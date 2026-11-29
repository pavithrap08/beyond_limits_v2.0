import { useState, useEffect } from 'react';
import { Heart, Trash2, Send, ShieldCheck, MessageCircle } from 'lucide-react';
import {
  getSharedPeerPosts,
  saveSharedPeerPosts,
  type SharedPeerPost,
} from '../../utils/adminStore';
import { api } from '../../services/apiClient';

type TopicFilter = 'all' | 'stress' | 'overwhelmed' | 'wins' | 'daily';

export default function AdminPeerCirclePage() {
  const [posts, setPosts] = useState<SharedPeerPost[]>(() => getSharedPeerPosts());
  const [filter, setFilter] = useState<TopicFilter>('all');
  const [replyText, setReplyText] = useState<Record<string, string>>({});

  useEffect(() => {
    api
      .getPeerPosts()
      .then((remote) => {
        if (Array.isArray(remote) && remote.length > 0) {
          setPosts(remote);
          saveSharedPeerPosts(remote);
        }
      })
      .catch(() => {});
  }, []);

  const updatePosts = (next: SharedPeerPost[]) => {
    setPosts(next);
    saveSharedPeerPosts(next);
  };

  const handleDeletePost = (id: string) => {
    updatePosts(posts.filter((p) => p.id !== id));
    api.deletePeerPost(id).catch(() => {});
  };

  const handleAdminReply = (postId: string) => {
    const text = (replyText[postId] || '').trim();
    if (!text) return;
    const newReply = {
      id: `admin-rep-${Date.now()}`,
      author: 'Beyond Limits Educator',
      badge: '🛡️ Verified Educator',
      text,
      time: 'Just now',
    };
    const next = posts.map((p) =>
      p.id === postId
        ? {
            ...p,
            replies: [...p.replies, newReply],
          }
        : p
    );
    updatePosts(next);
    api.replyToPeerPost(postId, newReply).catch(() => {});
    setReplyText((prev) => ({ ...prev, [postId]: '' }));
  };

  const visible = filter === 'all' ? posts : posts.filter((p) => p.topic === filter);

  return (
    <div className="animate-fade-in space-y-6 pb-10">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2 mb-1 flex-wrap">
            <h1 className="text-2xl font-bold text-text flex items-center gap-2">
              <Heart className="w-6 h-6 text-rose-500" />
              <span>Kindred Peer Circle Monitor</span>
            </h1>
            <span className="badge badge-lavender font-mono text-xs">{posts.length} Student Posts</span>
          </div>
          <p className="text-sm text-text-light">
            Read student emotional check-ins, offer supportive educator replies, and keep Peer Circle safe and kind
          </p>
        </div>
      </div>

      {/* Topic Filters */}
      <div className="flex flex-wrap gap-2">
        {[
          { id: 'all' as const, label: '✨ All Posts' },
          { id: 'stress' as const, label: '🌱 Study Stress' },
          { id: 'overwhelmed' as const, label: '🌿 Overwhelmed' },
          { id: 'wins' as const, label: '🏆 Small Wins' },
          { id: 'daily' as const, label: '🤝 Daily Life' },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setFilter(t.id)}
            className={`px-3 py-1.5 rounded-xl text-xs font-extrabold border cursor-pointer ${
              filter === t.id
                ? 'bg-purple-800 text-white border-purple-500'
                : 'bg-card text-text border-border/60 hover:border-purple-400'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {visible.length === 0 ? (
        <div className="card text-center py-12 text-text-light">
          <MessageCircle className="w-10 h-10 mx-auto mb-2 opacity-30" />
          <p className="text-sm">No peer circle posts in this category yet.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {visible.map((post) => (
            <article key={post.id} className="card space-y-3.5">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <span className="w-10 h-10 rounded-full bg-purple-100 border border-purple-300 flex items-center justify-center text-lg shrink-0">
                    {post.avatar}
                  </span>
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-bold text-sm text-text">{post.author}</span>
                      <span className="badge badge-lavender text-[10px]">{post.badge}</span>
                      <span className="badge badge-teal uppercase text-[10px]">{post.topic}</span>
                    </div>
                    <p className="text-[11px] text-text-light">{post.time}</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => handleDeletePost(post.id)}
                  className="btn btn-sm btn-ghost text-rose-600 hover:bg-rose-100 inline-flex items-center gap-1"
                  title="Remove post from Peer Circle"
                >
                  <Trash2 className="w-4 h-4" />
                  <span className="hidden sm:inline">Remove</span>
                </button>
              </div>

              <p className="text-sm text-text leading-relaxed">{post.text}</p>

              <div className="flex flex-wrap gap-2 text-xs text-text-light pt-1 border-t border-border/40">
                <span>🫂 {post.reactions.hug} Hugs</span>
                <span>·</span>
                <span>👂 {post.reactions.hear} Heard</span>
                <span>·</span>
                <span>🌟 {post.reactions.cheer} Cheers</span>
                <span>·</span>
                <span>💪 {post.reactions.proud} Proud</span>
                <span>·</span>
                <span className="font-semibold text-text">{post.replies.length} Replies</span>
              </div>

              {post.replies.length > 0 && (
                <div className="space-y-2 pl-3 border-l-2 border-purple-300">
                  {post.replies.map((r) => (
                    <div key={r.id} className="p-2.5 rounded-xl bg-sage/35 text-xs space-y-0.5">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-extrabold text-text">{r.author}</span>
                        <span className="badge badge-amber text-[10px]">{r.badge}</span>
                        <span className="text-[10px] text-text-light">{r.time}</span>
                      </div>
                      <p className="text-text-light">{r.text}</p>
                    </div>
                  ))}
                </div>
              )}

              {/* Educator Reply Bar */}
              <div className="flex items-center gap-2 pt-1">
                <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                <input
                  type="text"
                  value={replyText[post.id] || ''}
                  onChange={(e) =>
                    setReplyText((prev) => ({ ...prev, [post.id]: e.target.value }))
                  }
                  placeholder="Send a supportive Educator / Counselor reply..."
                  className="input flex-1 text-xs py-2"
                />
                <button
                  type="button"
                  onClick={() => handleAdminReply(post.id)}
                  disabled={!(replyText[post.id] || '').trim()}
                  className="btn btn-primary btn-sm"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Reply</span>
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
