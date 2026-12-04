import { useEffect, useMemo, useRef, useState } from "react";
import {
  Home, Compass, PlusSquare, Inbox, UserRound, Search, Heart, MessageCircle,
  Share2, Bookmark, Volume2, VolumeX, LogIn, LogOut, X, Play, Video, Menu
} from "lucide-react";
import { supabase, isSupabaseConfigured } from "./supabase";

const demoVideos = [
  {
    id: "demo-1",
    title: "Welcome to Friend Info ✨",
    description: "Your place for short videos, creativity and friends. #FriendInfo",
    username: "friendinfo",
    display_name: "Friend Info",
    video_url: "https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4",
    likes_count: 128,
    comments_count: 12,
    demo: true
  },
  {
    id: "demo-2",
    title: "Share your moments",
    description: "Create, discover and connect. #shortvideos",
    username: "creator",
    display_name: "Creator",
    video_url: "https://www.w3schools.com/html/mov_bbb.mp4",
    likes_count: 86,
    comments_count: 7,
    demo: true
  }
];

function initials(name = "Friend") {
  return name.trim().slice(0, 1).toUpperCase();
}

export default function App() {
  const [session, setSession] = useState(null);
  const [profile, setProfile] = useState(null);
  const [videos, setVideos] = useState(demoVideos);
  const [activeTab, setActiveTab] = useState("For You");
  const [activeIndex, setActiveIndex] = useState(0);
  const [authOpen, setAuthOpen] = useState(false);
  const [uploadOpen, setUploadOpen] = useState(false);
  const [commentVideo, setCommentVideo] = useState(null);
  const [comments, setComments] = useState([]);
  const [liked, setLiked] = useState({});
  const [saved, setSaved] = useState({});
  const [following, setFollowing] = useState({});
  const [muted, setMuted] = useState(true);
  const [notice, setNotice] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [authMode, setAuthMode] = useState("login");
  const [loading, setLoading] = useState(false);
  const feedRef = useRef(null);

  useEffect(() => {
    if (!isSupabaseConfigured) return;
    supabase.auth.getSession().then(({ data }) => setSession(data.session));
    const { data: listener } = supabase.auth.onAuthStateChange((_event, next) => setSession(next));
    return () => listener.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (!session || !supabase) { setProfile(null); return; }
    loadProfile();
  }, [session]);

  useEffect(() => {
    if (isSupabaseConfigured) loadVideos();
  }, []);

  useEffect(() => {
    const nodes = document.querySelectorAll(".video-card");
    if (!nodes.length) return;
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting && entry.intersectionRatio > 0.65) {
          const index = Number(entry.target.dataset.index);
          setActiveIndex(index);
          const video = entry.target.querySelector("video");
          if (video) video.play().catch(() => {});
        } else {
          const video = entry.target.querySelector("video");
          if (video) video.pause();
        }
      });
    }, { threshold: [0.65] });
    nodes.forEach((node) => observer.observe(node));
    return () => observer.disconnect();
  }, [videos, activeTab]);

  async function loadProfile() {
    const user = session?.user;
    if (!user || !supabase) return;
    const { data } = await supabase.from("profiles").select("*").eq("id", user.id).maybeSingle();
    if (data) setProfile(data);
    else {
      const fallback = {
        id: user.id,
        username: user.email?.split("@")[0] || "new_user",
        display_name: user.user_metadata?.display_name || "New User"
      };
      const { data: created } = await supabase.from("profiles").upsert(fallback).select().single();
      setProfile(created || fallback);
    }
  }

  async function loadVideos() {
    const { data, error } = await supabase.from("videos")
      .select("id, user_id, caption, video_url, thumbnail_url, created_at, profiles(username, display_name, avatar_url)")
      .eq("visibility", "public").order("created_at", { ascending: false }).limit(50);
    if (!error && data?.length) {
      setVideos(data.map(v => ({
        ...v,
        title: v.caption || "",
        description: v.caption || "",
        username: v.profiles?.username || "user",
        display_name: v.profiles?.display_name || "Friend",
        likes_count: 0,
        comments_count: 0
      })));
    }
  }

  async function signIn(email, password) {
    setLoading(true);
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    setLoading(false);
    if (error) setNotice(error.message);
    else setAuthOpen(false);
  }

  async function signUp(email, password, name) {
    setLoading(true);
    const username = (email.split("@")[0] || "user").toLowerCase().replace(/[^a-z0-9_]/g, "_");
    const { data, error } = await supabase.auth.signUp({
      email, password, options: { data: { display_name: name, username } }
    });
    setLoading(false);
    if (error) setNotice(error.message);
    else {
      if (data.user) await supabase.from("profiles").upsert({
        id: data.user.id, username, display_name: name || username
      });
      setNotice("Account created. Check your email if confirmation is enabled.");
      setAuthOpen(false);
    }
  }

  async function signOut() {
    if (supabase) await supabase.auth.signOut();
    setSession(null);
    setProfile(null);
  }

  async function toggleLike(video) {
    if (video.demo) {
      setLiked(p => ({ ...p, [video.id]: !p[video.id] }));
      return;
    }
    if (!session) return setAuthOpen(true);
    const already = liked[video.id];
    if (already) {
      await supabase.from("likes").delete().eq("video_id", video.id).eq("user_id", session.user.id);
    } else {
      await supabase.from("likes").insert({ video_id: video.id, user_id: session.user.id });
    }
    setLiked(p => ({ ...p, [video.id]: !already }));
  }

  async function toggleSave(video) {
    if (!session) return setAuthOpen(true);
    const already = saved[video.id];
    if (video.demo) return setSaved(p => ({ ...p, [video.id]: !p[video.id] }));
    if (already) await supabase.from("bookmarks").delete().eq("video_id", video.id).eq("user_id", session.user.id);
    else await supabase.from("bookmarks").insert({ video_id: video.id, user_id: session.user.id });
    setSaved(p => ({ ...p, [video.id]: !already }));
  }

  async function openComments(video) {
    setCommentVideo(video);
    setComments([]);
    if (!video.demo && supabase) {
      const { data } = await supabase.from("comments")
        .select("id, body, created_at, profiles(username, display_name)")
        .eq("video_id", video.id).order("created_at", { ascending: true }).limit(100);
      setComments(data || []);
    }
  }

  async function postComment(body) {
    if (!session) return setAuthOpen(true);
    if (!commentVideo || !body.trim()) return;
    if (commentVideo.demo) {
      setComments(p => [...p, { id: crypto.randomUUID(), body, profiles: { username: profile?.username || "you" } }]);
      return;
    }
    const { data, error } = await supabase.from("comments").insert({
      video_id: commentVideo.id, user_id: session.user.id, body: body.trim()
    }).select("id, body, created_at, profiles(username, display_name)").single();
    if (error) setNotice(error.message);
    else setComments(p => [...p, data]);
  }

  async function uploadVideo(file, caption) {
    if (!session) return setAuthOpen(true);
    if (!file) return;
    if (!file.type.startsWith("video/")) return setNotice("Please choose a video file.");
    if (file.size > 100 * 1024 * 1024) return setNotice("For this starter version, choose a video under 100 MB.");
    setLoading(true);
    const path = `${session.user.id}/${Date.now()}-${file.name.replace(/[^a-zA-Z0-9._-]/g, "_")}`;
    const { error: storageError } = await supabase.storage.from("videos").upload(path, file, {
      cacheControl: "3600", upsert: false, contentType: file.type
    });
    if (storageError) { setLoading(false); return setNotice(storageError.message); }
    const { data: urlData } = supabase.storage.from("videos").getPublicUrl(path);
    const { error } = await supabase.from("videos").insert({
      user_id: session.user.id, caption, video_url: urlData.publicUrl, storage_path: path, visibility: "public"
    });
    setLoading(false);
    if (error) setNotice(error.message);
    else {
      setUploadOpen(false);
      setNotice("Video uploaded successfully.");
      loadVideos();
    }
  }

  const visibleVideos = useMemo(() => {
    let list = videos;
    if (activeTab === "Following") list = list.filter(v => following[v.user_id || v.username]);
    if (searchTerm.trim()) list = list.filter(v =>
      `${v.title} ${v.description} ${v.username} ${v.display_name}`.toLowerCase().includes(searchTerm.toLowerCase())
    );
    return list.length ? list : (activeTab === "Following" ? [] : videos);
  }, [videos, activeTab, searchTerm, following]);

  function showNotice(message) {
    setNotice(message);
    window.setTimeout(() => setNotice(""), 3500);
  }

  return (
    <div className="app-shell">
      <header className="topbar">
        <a className="brand" href="#" onClick={e => { e.preventDefault(); setActiveTab("For You"); }}>
          <span className="brand-mark">F</span><span>friend<span className="brand-accent">info</span></span>
        </a>
        <div className="search-box"><Search size={17}/><input value={searchTerm} onChange={e => setSearchTerm(e.target.value)} placeholder="Search videos, creators..." /></div>
        <div className="top-actions">
          {session ? <button className="user-chip" onClick={signOut}><span className="avatar">{initials(profile?.display_name)}</span><span>Log out</span><LogOut size={16}/></button>
            : <button className="primary small" onClick={() => setAuthOpen(true)}><LogIn size={16}/> Log in</button>}
        </div>
      </header>

      <aside className="sidebar">
        <div className="side-label">DISCOVER</div>
        {[
          [Home, "For You"], [Compass, "Following"], [Search, "Explore"], [Inbox, "Inbox"], [UserRound, "Profile"]
        ].map(([Icon, label]) => (
          <button key={label} className={`nav-item ${activeTab === label ? "active" : ""}`} onClick={() => {
            if (label === "Inbox" || label === "Profile") {
              if (!session) setAuthOpen(true); else showNotice(label + " is in the next feature milestone.");
            } else setActiveTab(label === "Explore" ? "For You" : label);
          }}><Icon size={20}/><span>{label}</span></button>
        ))}
        <button className="create-button" onClick={() => session ? setUploadOpen(true) : setAuthOpen(true)}><PlusSquare size={19}/> Create video</button>
        <div className="sidebar-bottom"><div className="tiny-logo">F</div><span>Made for moments.</span><small>© 2026 Friend Info</small></div>
      </aside>

      <main className="main-content" ref={feedRef}>
        <div className="feed-heading">
          <div><div className="eyebrow">YOUR DAILY DOSE OF CREATIVITY</div><h1>{activeTab === "Following" ? "Following" : "For You"}</h1></div>
          <div className="feed-tabs">
            <button className={activeTab !== "Following" ? "selected" : ""} onClick={() => setActiveTab("For You")}>For You</button>
            <button className={activeTab === "Following" ? "selected" : ""} onClick={() => setActiveTab("Following")}>Following</button>
          </div>
        </div>

        {!isSupabaseConfigured && <div className="setup-banner"><strong>Preview mode</strong><span>Connect Supabase to enable real accounts, uploads, likes and comments. See README.md.</span></div>}

        {visibleVideos.length ? <div className="feed-list">
          {visibleVideos.map((video, index) => (
            <article className="video-card" data-index={index} key={video.id}>
              <div className="video-frame">
                <video src={video.video_url} poster={video.thumbnail_url || undefined} loop playsInline muted={muted}
                  controls={false} onClick={e => e.currentTarget.paused ? e.currentTarget.play() : e.currentTarget.pause()} />
                <div className="video-top-gradient"></div>
                <div className="video-tag"><span className="live-dot"></span> FRIEND INFO</div>
                <button className="sound-toggle" onClick={() => setMuted(m => !m)}>{muted ? <VolumeX/> : <Volume2/>}</button>
                <div className="video-caption">
                  <div className="creator-row"><div className="avatar">{initials(video.display_name)}</div><strong>@{video.username}</strong>
                    {session && video.user_id !== session.user.id && <button className="follow-btn" onClick={() => setFollowing(p => ({ ...p, [video.user_id || video.username]: !p[video.user_id || video.username] }))}>{following[video.user_id || video.username] ? "Following" : "Follow"}</button>}
                  </div>
                  <p>{video.description || video.title}</p>
                </div>
                <div className="video-actions">
                  <button onClick={() => toggleLike(video)} className={liked[video.id] ? "liked" : ""}><span className="action-circle"><Heart fill={liked[video.id] ? "currentColor" : "none"}/></span><small>{(video.likes_count || 0) + (liked[video.id] ? 1 : 0)}</small></button>
                  <button onClick={() => openComments(video)}><span className="action-circle"><MessageCircle/></span><small>{video.comments_count || 0}</small></button>
                  <button onClick={() => toggleSave(video)} className={saved[video.id] ? "saved" : ""}><span className="action-circle"><Bookmark fill={saved[video.id] ? "currentColor" : "none"}/></span><small>Save</small></button>
                  <button onClick={() => navigator.clipboard?.writeText(video.video_url).then(() => showNotice("Video link copied."))}><span className="action-circle"><Share2/></span><small>Share</small></button>
                </div>
                <div className="play-hint"><Play size={16} fill="white"/> Tap video to play / pause</div>
              </div>
            </article>
          ))}
        </div> : <div className="empty-state"><Video size={38}/><h3>Nothing here yet</h3><p>Follow creators or explore the For You feed.</p></div>}
      </main>

      <nav className="mobile-nav">
        <button onClick={() => setActiveTab("For You")}><Home/><small>Home</small></button>
        <button onClick={() => setActiveTab("Following")}><Compass/><small>Following</small></button>
        <button className="mobile-create" onClick={() => session ? setUploadOpen(true) : setAuthOpen(true)}><PlusSquare/><small>Create</small></button>
        <button onClick={() => session ? showNotice("Inbox will be added in the next milestone.") : setAuthOpen(true)}><Inbox/><small>Inbox</small></button>
        <button onClick={() => session ? showNotice("Profile page will be added in the next milestone.") : setAuthOpen(true)}><UserRound/><small>Profile</small></button>
      </nav>

      {authOpen && <AuthModal onClose={() => setAuthOpen(false)} mode={authMode} setMode={setAuthMode} onLogin={signIn} onSignup={signUp} loading={loading}/>}
      {uploadOpen && <UploadModal onClose={() => setUploadOpen(false)} onUpload={uploadVideo} loading={loading}/>}
      {commentVideo && <CommentsModal video={commentVideo} comments={comments} onClose={() => setCommentVideo(null)} onPost={postComment} session={session} onLogin={() => setAuthOpen(true)}/>}
      {notice && <div className="toast" role="status">{notice}<button onClick={() => setNotice("")}><X size={15}/></button></div>}
    </div>
  );
}

function AuthModal({ onClose, mode, setMode, onLogin, onSignup, loading }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [error, setError] = useState("");
  const submit = async (e) => {
    e.preventDefault();
    if (!isSupabaseConfigured) return setError("First connect your Supabase project. Follow README.md.");
    if (mode === "signup") await onSignup(email, password, name);
    else await onLogin(email, password);
  };
  return <div className="modal-backdrop" onMouseDown={onClose}><div className="modal" onMouseDown={e => e.stopPropagation()}>
    <button className="modal-close" onClick={onClose}><X/></button><div className="modal-brand"><span className="brand-mark">F</span></div>
    <h2>{mode === "login" ? "Welcome back" : "Join Friend Info"}</h2><p className="muted">A world of moments, made by you.</p>
    <form onSubmit={submit}>
      {mode === "signup" && <label>Display name<input required value={name} onChange={e => setName(e.target.value)} placeholder="Your name"/></label>}
      <label>Email address<input type="email" required value={email} onChange={e => setEmail(e.target.value)} placeholder="you@example.com"/></label>
      <label>Password<input type="password" minLength="6" required value={password} onChange={e => setPassword(e.target.value)} placeholder="At least 6 characters"/></label>
      {error && <p className="form-error">{error}</p>}
      <button className="primary full" disabled={loading}>{loading ? "Please wait..." : mode === "login" ? "Log in" : "Create account"}</button>
    </form>
    <p className="switch-auth">{mode === "login" ? "New here?" : "Already have an account?"} <button onClick={() => setMode(mode === "login" ? "signup" : "login")}>{mode === "login" ? "Create account" : "Log in"}</button></p>
  </div></div>;
}

function UploadModal({ onClose, onUpload, loading }) {
  const [file, setFile] = useState(null);
  const [caption, setCaption] = useState("");
  return <div className="modal-backdrop" onMouseDown={onClose}><div className="modal" onMouseDown={e => e.stopPropagation()}>
    <button className="modal-close" onClick={onClose}><X/></button><h2>Share a video</h2><p className="muted">Choose a video up to 100 MB for this starter setup.</p>
    <label className="file-drop"><PlusSquare size={30}/><strong>{file ? file.name : "Choose a video"}</strong><span>MP4, MOV, WebM and other browser-supported formats</span><input type="file" accept="video/*" onChange={e => setFile(e.target.files?.[0] || null)}/></label>
    <label>Caption<textarea value={caption} onChange={e => setCaption(e.target.value)} maxLength={500} placeholder="Write a caption..."/></label>
    <button className="primary full" disabled={!file || loading} onClick={() => onUpload(file, caption)}>{loading ? "Uploading..." : "Post video"}</button>
  </div></div>;
}

function CommentsModal({ video, comments, onClose, onPost, session, onLogin }) {
  const [body, setBody] = useState("");
  return <div className="modal-backdrop" onMouseDown={onClose}><div className="modal comments-modal" onMouseDown={e => e.stopPropagation()}>
    <button className="modal-close" onClick={onClose}><X/></button><h2>Comments</h2><p className="muted">{video.title || video.description}</p>
    <div className="comments-list">{comments.length ? comments.map(c => <div className="comment" key={c.id}><div className="avatar">{initials(c.profiles?.username || "F")}</div><div><strong>@{c.profiles?.username || "friend"}</strong><p>{c.body}</p></div></div>) : <div className="empty-comments">Be the first to comment.</div>}</div>
    <form className="comment-form" onSubmit={e => { e.preventDefault(); if (!session) onLogin(); else { onPost(body); setBody(""); } }}>
      <input value={body} onChange={e => setBody(e.target.value)} placeholder="Add a comment..." maxLength={1000}/>
      <button className="primary" disabled={!body.trim()}>Post</button>
    </form>
  </div></div>;
}
