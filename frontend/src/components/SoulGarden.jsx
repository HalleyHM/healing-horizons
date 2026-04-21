import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Heart, MessageCircle, X, Navigation } from 'lucide-react';
import { useAuth } from '../store/AuthContext';
import { supabase, isSupabaseReady } from '../lib/supabase';
import { checkRateLimit, sanitizeInput } from '../utils/security';
import { useTranslation } from 'react-i18next';

// Fallback mock data used when Supabase is not configured
const MOCK_POSTS = [
  { id: 1, title: 'Feeling lighter today', content: 'I finally managed to meditate for 10 minutes straight. It feels like a small win, but I am proud of myself.', author_name: 'Anonymous', likes: 98, comments: [{ author_name: 'Healer123', text: 'So proud of you!' }] },
  { id: 2, title: 'Anxiety at night', content: 'Does anyone else feel a wave of sadness right before sleeping? How do you cope with it?', author_name: 'Luna', likes: 12, comments: [] },
  { id: 3, title: 'A gentle reminder', content: 'You are doing the best you can, and that is enough. Take a deep breath.', author_name: 'CloudWatcher', likes: 395, comments: [{ author_name: 'Anon', text: 'I needed this today. Thanks.' }] },
  { id: 4, title: 'I saw a butterfly', content: 'It landed on my window. Reminded me that beautiful things still exist.', author_name: 'Anonymous', likes: 4, comments: [] },
  { id: 5, title: 'Struggling with focus', content: 'Work is piling up but my mind is foggy.', author_name: 'JohnD', likes: 25, comments: [] },
];

export const SoulGarden = () => {
  const { t } = useTranslation();
  const [posts, setPosts] = useState([]);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [selectedPost, setSelectedPost] = useState(null);
  const { user, addXP, openModal } = useAuth();
  const [showToast, setShowToast] = useState('');

  // ──────────────────────────────────────
  // Load posts on mount
  // ──────────────────────────────────────
  const fetchPosts = useCallback(async () => {
    if (isSupabaseReady()) {
      try {
        const { data, error } = await supabase
          .from('posts')
          .select('*, comments(*)')
          .order('created_at', { ascending: false });

        if (error) throw error;
        setPosts(data || []);
      } catch (err) {
        console.warn('Posts fetch error, falling back to mock:', err);
        setPosts(MOCK_POSTS);
      }
    } else {
      setPosts(MOCK_POSTS);
    }
  }, []);

  useEffect(() => {
    fetchPosts();

    // Realtime subscription for new posts & likes
    if (isSupabaseReady()) {
      const channel = supabase
        .channel('soul-garden-realtime')
        .on('postgres_changes', { event: '*', schema: 'public', table: 'posts' }, () => {
          fetchPosts(); // Re-fetch on any change
        })
        .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'comments' }, () => {
          fetchPosts();
        })
        .subscribe();

      return () => { supabase.removeChannel(channel); };
    }
  }, [fetchPosts]);

  // Reward calculation (100, 200, 400, 800...)
  const checkRewardMilestone = (currentLikes) => {
    if (currentLikes < 100) return false;
    const logVal = Math.log2(currentLikes / 100);
    return logVal % 1 === 0;
  };

  const handleLike = async (id, currentLikes) => {
    if (!user) { openModal('login'); return; }

    const newLikes = currentLikes + 1;

    // Optimistic UI update
    setPosts(prev => prev.map(p => p.id === id ? { ...p, likes: newLikes } : p));
    if (selectedPost && selectedPost.id === id) {
      setSelectedPost(prev => ({ ...prev, likes: newLikes }));
    }

    // Sync to Supabase
    if (isSupabaseReady() && user?.id && !user.id.startsWith('demo-')) {
      try {
        await supabase.rpc('increment_post_likes', { target_post_id: id });
        await supabase.from('post_likes').insert({ user_id: user.id, post_id: id });
      } catch (err) {
        console.warn('Like sync error:', err);
      }
    }

    if (checkRewardMilestone(newLikes)) {
      addXP(50);
      setShowToast(`Milestone reached! +50 XP awarded!`);
      setTimeout(() => setShowToast(''), 4000);
    }
  };

  const handleAddPost = async (newPost) => {
    // Spam protection
    const rateCheck = checkRateLimit(`post:${user?.id || 'anon'}`, 3, 60000);
    if (!rateCheck.allowed) {
      setShowToast(`Slow down! Try again in ${Math.ceil(rateCheck.retryAfterMs / 1000)}s`);
      setTimeout(() => setShowToast(''), 3000);
      return;
    }

    // Sanitize inputs
    newPost.title = sanitizeInput(newPost.title);
    newPost.content = sanitizeInput(newPost.content);

    if (isSupabaseReady() && user?.id && !user.id.startsWith('demo-')) {
      try {
        const { error } = await supabase.from('posts').insert({
          author_id: user.id,
          author_name: newPost.author_name,
          title: newPost.title,
          content: newPost.content,
        });
        if (error) throw error;
        await fetchPosts(); // Refresh from DB
      } catch (err) {
        console.warn('Post insert error:', err);
        // Still add locally as fallback
        setPosts(prev => [{ ...newPost, id: Date.now(), likes: 0, comments: [] }, ...prev]);
      }
    } else {
      setPosts(prev => [{ ...newPost, id: Date.now(), likes: 0, comments: [] }, ...prev]);
    }

    setIsCreateOpen(false);
    addXP(10);
    setShowToast('Post created! +10 XP');
    setTimeout(() => setShowToast(''), 3000);
  };

  const handleAddComment = async (postId, commentText) => {
    if (!user || !commentText.trim()) return;

    // Spam protection for comments
    const rateCheck = checkRateLimit(`comment:${user?.id || 'anon'}`, 10, 60000);
    if (!rateCheck.allowed) {
      setShowToast(`Too many comments! Wait ${Math.ceil(rateCheck.retryAfterMs / 1000)}s`);
      setTimeout(() => setShowToast(''), 3000);
      return;
    }

    commentText = sanitizeInput(commentText);

    const newComment = {
      author_name: user.displayName,
      text: commentText,
    };

    if (isSupabaseReady() && user?.id && !user.id.startsWith('demo-')) {
      try {
        await supabase.from('comments').insert({
          post_id: postId,
          author_id: user.id,
          author_name: user.displayName,
          text: commentText,
        });
        await fetchPosts();
      } catch (err) {
        console.warn('Comment insert error:', err);
        // Local fallback
        setPosts(prev => prev.map(p =>
          p.id === postId ? { ...p, comments: [...(p.comments || []), newComment] } : p
        ));
      }
    } else {
      setPosts(prev => prev.map(p =>
        p.id === postId ? { ...p, comments: [...(p.comments || []), newComment] } : p
      ));
    }

    // Update selected post view too
    if (selectedPost?.id === postId) {
      setSelectedPost(prev => ({
        ...prev,
        comments: [...(prev.comments || []), newComment],
      }));
    }
  };

  return (
    <div className="w-full max-w-7xl mx-auto px-4 py-12 relative min-h-screen">
      <div className="mb-12 text-center">
        <h2 className="text-4xl font-serif text-gray-900 dark:text-pastel-purple mb-4">{t('garden.title')}</h2>
        <p className="text-gray-500 dark:text-gray-400">{t('garden.desc')}</p>
      </div>

      {/* Masonry-style Grid */}
      <div className="columns-1 sm:columns-2 lg:columns-3 gap-6 space-y-6">
        {posts.map((post, i) => (
          <motion.div
            key={post.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="break-inside-avoid bg-white/70 dark:bg-[#1a1a24]/80 backdrop-blur-md rounded-3xl p-6 shadow-sm border border-gray-100 dark:border-white/5 cursor-pointer hover:shadow-md transition-shadow group"
            onClick={() => setSelectedPost(post)}
          >
            <h3 className="text-xl font-medium text-gray-800 dark:text-gray-100 mb-3">{post.title}</h3>
            <p className="text-gray-600 dark:text-gray-300 text-sm leading-relaxed mb-6 line-clamp-4">{post.content}</p>
            
            <div className="flex items-center justify-between mt-4 pt-4 border-t border-gray-100 dark:border-white/5">
              <span className="text-xs font-medium text-pastel-purple bg-pastel-purple/10 px-3 py-1 rounded-full">
                {post.author_name}
              </span>
              <div className="flex gap-4 text-gray-400">
                <button 
                  onClick={(e) => { e.stopPropagation(); handleLike(post.id, post.likes); }}
                  className="flex items-center gap-1.5 hover:text-pink-500 transition-colors"
                >
                  <Heart size={16} className={post.likes >= 100 ? "fill-pink-500 text-pink-500" : ""} />
                  <span className="text-xs">{post.likes}</span>
                </button>
                <div className="flex items-center gap-1.5 hover:text-blue-400 transition-colors">
                  <MessageCircle size={16} />
                  <span className="text-xs">{post.comments?.length || 0}</span>
                </div>
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Floating Action Button */}
      <motion.button
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={() => user ? setIsCreateOpen(true) : openModal('login')}
        className="fixed bottom-8 right-8 w-14 h-14 bg-pastel-purple rounded-full shadow-lg shadow-pastel-purple/30 flex items-center justify-center text-gray-900 border border-white/20 z-40"
      >
        <Navigation className="w-6 h-6 rotate-45 -ml-1 mt-1" />
      </motion.button>

      {/* Modals */}
      <CreatePostModal isOpen={isCreateOpen} onClose={() => setIsCreateOpen(false)} onSubmit={handleAddPost} />
      <PostDetailModal 
        post={selectedPost} 
        onClose={() => setSelectedPost(null)} 
        onLike={() => selectedPost && handleLike(selectedPost.id, selectedPost.likes)} 
        onComment={handleAddComment}
      />
      
      {/* Toast Notification */}
      <AnimatePresence>
        {showToast && (
          <motion.div
            initial={{ opacity: 0, y: 50, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.9 }}
            className="fixed bottom-24 right-8 bg-gray-900 text-white px-6 py-3 rounded-full shadow-2xl flex items-center gap-3 z-50 text-sm font-medium"
          >
            <span className="text-xl">✨</span> {showToast}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

const CreatePostModal = ({ isOpen, onClose, onSubmit }) => {
  const { t } = useTranslation();
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [isAnon, setIsAnon] = useState(false);
  const { user } = useAuth();

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        className="w-full max-w-lg bg-white/90 dark:bg-[#1a1a24]/95 backdrop-blur-xl rounded-3xl shadow-2xl border border-white/20 p-6 sm:p-8 relative"
      >
        <button onClick={onClose} className="absolute top-6 right-6 text-gray-400 hover:text-gray-900 dark:hover:text-white"><X size={20}/></button>
        <h2 className="text-2xl font-serif text-pastel-purple mb-6">{t('garden.new_post')}</h2>
        
        <input 
          type="text" placeholder="A short title..." value={title} onChange={e => setTitle(e.target.value)}
          className="w-full bg-transparent border-b border-gray-200 dark:border-white/10 text-xl font-medium text-gray-800 dark:text-white mb-6 pb-2 focus:outline-none focus:border-pastel-purple"
          maxLength={60}
        />
        <textarea 
          placeholder="What's on your mind? This is a safe space..." value={content} onChange={e => setContent(e.target.value)}
          className="w-full bg-gray-50 dark:bg-black/20 rounded-2xl border border-gray-100 dark:border-white/5 text-gray-700 dark:text-gray-300 p-4 h-40 focus:outline-none focus:ring-1 focus:ring-pastel-purple resize-none mb-6"
        />
        
        <div className="flex items-center justify-between">
          <label className="flex items-center gap-2 cursor-pointer text-sm text-gray-500 dark:text-gray-400">
            <input type="checkbox" checked={isAnon} onChange={e => setIsAnon(e.target.checked)} className="rounded text-pastel-purple focus:ring-pastel-purple/30 bg-gray-100 dark:bg-black/20 border-gray-300 dark:border-white/10 w-4 h-4" />
            {t('garden.anonymous')}
          </label>
          <button 
            onClick={() => { if(title && content) { onSubmit({title, content, author_name: isAnon ? t('garden.anonymous') : user.displayName}); setTitle(''); setContent(''); } }}
            className={`px-6 py-2.5 rounded-full font-medium transition-all ${title && content ? 'bg-pastel-purple text-gray-900 hover:scale-105' : 'bg-gray-200 dark:bg-white/10 text-gray-400 dark:text-gray-500 cursor-not-allowed'}`}
          >
            {t('garden.share')}
          </button>
        </div>
      </motion.div>
    </div>
  );
};

const PostDetailModal = ({ post, onClose, onLike, onComment }) => {
  const { t } = useTranslation();
  const [commentText, setCommentText] = useState('');
  const { user, openModal } = useAuth();
  
  if (!post) return null;

  const handleSubmitComment = () => {
    if (!user) { openModal('login'); return; }
    if (!commentText.trim()) return;
    onComment(post.id, commentText);
    setCommentText('');
  };

  return (
    <div className="fixed inset-0 z-[100] flex md:items-center justify-center p-0 md:p-4 bg-black/60 backdrop-blur-md" onClick={onClose}>
      <motion.div
        initial={{ opacity: 0, y: 100 }} animate={{ opacity: 1, y: 0 }}
        onClick={e => e.stopPropagation()}
        className="w-full h-full md:h-auto max-h-[90vh] max-w-2xl bg-white dark:bg-[#1a1a24] md:rounded-[2rem] shadow-2xl flex flex-col relative overflow-hidden"
      >
        <div className="flex justify-between items-start p-6 pb-2 border-b border-gray-100 dark:border-white/5">
          <div>
            <span className="text-xs font-medium text-pastel-purple bg-pastel-purple/10 px-3 py-1 rounded-full mb-3 inline-block">
              {post.author_name}
            </span>
            <h2 className="text-2xl font-serif text-gray-900 dark:text-white mb-2">{post.title}</h2>
          </div>
          <button onClick={onClose} className="p-2 bg-gray-100 dark:bg-white/5 rounded-full text-gray-500"><X size={20}/></button>
        </div>

        <div className="p-6 overflow-y-auto flex-grow flex flex-col gap-6">
          <p className="text-lg text-gray-700 dark:text-gray-300 leading-relaxed font-serif">{post.content}</p>
          
          <div className="flex items-center gap-6 mt-4">
            <button onClick={onLike} className="flex items-center gap-2 px-4 py-2 rounded-full border border-gray-200 dark:border-white/10 hover:border-pink-500 hover:text-pink-500 transition-colors text-gray-500 group">
              <Heart size={20} className={`transition-all ${post.likes >= 100 ? 'fill-pink-500 text-pink-500' : 'group-hover:fill-pink-500'}`} />
              <span className="font-medium">{post.likes}</span>
            </button>
          </div>

          <div className="mt-8 border-t border-gray-100 dark:border-white/5 pt-6">
            <h4 className="text-sm font-bold text-gray-900 dark:text-white uppercase tracking-wider mb-6">Thoughts ({post.comments?.length || 0})</h4>
            <div className="space-y-4 mb-6">
              {(!post.comments || post.comments.length === 0) ? (
                <p className="text-gray-400 dark:text-gray-500 text-sm italic py-4 text-center">Be the first to share your thoughts...</p>
              ) : (
                post.comments.map((c, i) => (
                  <div key={i} className="bg-gray-50 dark:bg-black/20 p-4 rounded-2xl border border-transparent dark:border-white/5">
                    <div className="text-xs font-semibold text-pastel-purple mb-1">{c.author_name}</div>
                    <div className="text-gray-700 dark:text-gray-300 text-sm">{c.text}</div>
                  </div>
                ))
              )}
            </div>
            <div className="flex gap-3">
              <input 
                type="text" placeholder={t('garden.write_reply')}
                value={commentText} onChange={(e) => setCommentText(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSubmitComment()}
                className="flex-grow bg-gray-50 dark:bg-black/20 rounded-xl border border-gray-200 dark:border-white/10 text-gray-800 dark:text-white px-4 py-3 focus:outline-none focus:ring-2 focus:ring-pastel-purple text-sm"
              />
              <button onClick={handleSubmitComment} className="bg-pastel-purple text-gray-900 px-6 py-2 rounded-xl font-medium shrink-0 hover:brightness-110">{t('garden.reply')}</button>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
};
