import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { supabase, isSupabaseConfigured } from '../../lib/supabase';
import { Banner } from '../../types/database';
import { Plus, Trash2, Video, Image, CheckCircle, ExternalLink, Save, RefreshCw, Play } from 'lucide-react';

export const AdminBanners: React.FC = () => {
  const [banners, setBanners] = useState<Banner[]>([]);
  const [loading, setLoading] = useState(true);

  // Hero Display Mode ('video' | 'banner')
  const [displayMode, setDisplayMode] = useState<'video' | 'banner'>(() => {
    const saved = typeof window !== 'undefined' ? localStorage.getItem('rangparia_hero_mode') : null;
    return saved === 'video' ? 'video' : 'banner';
  });

  // Video Settings State
  const [videoSettings, setVideoSettings] = useState({
    url: '/uploads/videos/rp_vid_6ad2315b735b48.59298462.mp4',
    poster: '/assets/images/banners/hero_slide_1.svg',
    title: 'Rangparia Vision Atelier',
    subtitle: 'Curating iconic luxury eyewear, bespoke craftsmanship, and certified optometry in Bilimora.',
    btnText: 'Explore Collections',
    btnUrl: '/shop',
    loop: true,
    muted: true,
    autoplay: true
  });

  // Banner Creation Form State
  const [bannerTitle, setBannerTitle] = useState('');
  const [bannerSubtitle, setBannerSubtitle] = useState('');
  const [bannerLink, setBannerLink] = useState('/shop');
  const [bannerImage, setBannerImage] = useState('/assets/images/banners/hero_slide_1.svg');
  const [bannerOrder, setBannerOrder] = useState('1');
  const [slideInterval, setSlideInterval] = useState('4500');

  const [savingSettings, setSavingSettings] = useState(false);
  const [flash, setFlash] = useState<{ type: 'success' | 'danger'; text: string } | null>(null);

  // Fetch initial data
  const fetchData = async () => {
    setLoading(true);
    if (isSupabaseConfigured) {
      try {
        const [bannerRes, modeRes, videoRes] = await Promise.all([
          supabase.from('banners').select('*').order('display_order', { ascending: true }),
          supabase.from('site_settings').select('setting_value').eq('setting_key', 'hero_display_mode').maybeSingle(),
          supabase.from('site_settings').select('*').eq('setting_group', 'hero_video')
        ]);

        if (bannerRes.data) setBanners(bannerRes.data);

        if (modeRes.data?.setting_value) {
          const mode = modeRes.data.setting_value === 'video' ? 'video' : 'banner';
          setDisplayMode(mode);
          localStorage.setItem('rangparia_hero_mode', mode);
        }

        if (videoRes.data && videoRes.data.length > 0) {
          const map: any = {};
          videoRes.data.forEach((s: any) => {
            map[s.setting_key] = s.setting_value;
          });
          setVideoSettings((prev) => ({
            ...prev,
            url: map.hero_video_url || prev.url,
            poster: map.hero_video_poster || prev.poster,
            title: map.hero_video_title || prev.title,
            subtitle: map.hero_video_subtitle || prev.subtitle,
            btnText: map.hero_video_btn_text || prev.btnText,
            btnUrl: map.hero_video_btn_url || prev.btnUrl
          }));
        }
      } catch (err: any) {
        console.warn('Error loading hero settings:', err);
      }
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchData();
  }, []);

  // 1-Click Hero Mode Switcher
  const handleModeSwitch = async (newMode: 'video' | 'banner') => {
    setDisplayMode(newMode);
    localStorage.setItem('rangparia_hero_mode', newMode);
    window.dispatchEvent(new CustomEvent('hero_mode_changed', { detail: newMode }));

    const label = newMode === 'video' ? 'Cinematic Hero Video' : 'Image Banner Carousel';

    if (isSupabaseConfigured) {
      try {
        await supabase.from('site_settings').upsert({
          setting_key: 'hero_display_mode',
          setting_value: newMode,
          setting_group: 'display'
        }, { onConflict: 'setting_key' });
        setFlash({ type: 'success', text: `Homepage Hero display mode updated to: ${label}. Live visitors will now see the ${label}.` });
      } catch (e: any) {
        setFlash({ type: 'success', text: `Mode switched to ${label} (saved locally).` });
      }
    } else {
      setFlash({ type: 'success', text: `Homepage Hero display mode updated to: ${label} (active immediately).` });
    }
  };

  // Save Video settings
  const handleSaveVideoSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingSettings(true);

    if (isSupabaseConfigured) {
      try {
        const updates = [
          { setting_key: 'hero_video_url', setting_value: videoSettings.url, setting_group: 'hero_video' },
          { setting_key: 'hero_video_poster', setting_value: videoSettings.poster, setting_group: 'hero_video' },
          { setting_key: 'hero_video_title', setting_value: videoSettings.title, setting_group: 'hero_video' },
          { setting_key: 'hero_video_subtitle', setting_value: videoSettings.subtitle, setting_group: 'hero_video' },
          { setting_key: 'hero_video_btn_text', setting_value: videoSettings.btnText, setting_group: 'hero_video' },
          { setting_key: 'hero_video_btn_url', setting_value: videoSettings.btnUrl, setting_group: 'hero_video' }
        ];

        for (const u of updates) {
          await supabase.from('site_settings').upsert(u, { onConflict: 'setting_key' });
        }
        setFlash({ type: 'success', text: 'Hero video configuration saved to store parameters.' });
      } catch (err: any) {
        setFlash({ type: 'danger', text: `Failed to save video settings: ${err.message}` });
      }
    } else {
      setFlash({ type: 'success', text: 'Hero video settings updated successfully.' });
    }
    setSavingSettings(false);
  };

  // Add Banner Slide
  const handleAddBanner = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!bannerTitle.trim()) return;

    const newBanner = {
      title: bannerTitle.trim(),
      subtitle: bannerSubtitle.trim(),
      image_path: bannerImage.trim(),
      image_url: bannerImage.trim(),
      link_url: bannerLink.trim(),
      button_text: 'Explore Collection',
      display_order: Number(bannerOrder) || 1,
      is_active: true
    };

    if (isSupabaseConfigured) {
      try {
        const { data, error } = await supabase.from('banners').insert([newBanner]).select().single();
        if (error) throw error;
        if (data) setBanners((prev) => [...prev, data]);
        setFlash({ type: 'success', text: `Slide "${bannerTitle}" published to hero slider.` });
      } catch (err: any) {
        setFlash({ type: 'danger', text: `Failed to add banner: ${err.message}` });
      }
    } else {
      const mock = { id: Date.now(), ...newBanner };
      setBanners((prev) => [...prev, mock as any]);
      setFlash({ type: 'success', text: `Slide "${bannerTitle}" added to slider.` });
    }

    setBannerTitle('');
    setBannerSubtitle('');
  };

  const handleDeleteBanner = async (id: number) => {
    if (!window.confirm('Delete this hero slide?')) return;

    if (isSupabaseConfigured) {
      try {
        const { error } = await supabase.from('banners').delete().eq('id', id);
        if (error) throw error;
        setBanners((prev) => prev.filter((b) => b.id !== id));
        setFlash({ type: 'success', text: 'Hero banner removed.' });
      } catch (err: any) {
        setFlash({ type: 'danger', text: `Failed to remove: ${err.message}` });
      }
    } else {
      setBanners((prev) => prev.filter((b) => b.id !== id));
      setFlash({ type: 'success', text: 'Hero banner removed.' });
    }
  };

  return (
    <>
      <header className="admin-header">
        <div className="admin-page-title">
          <h1>Hero Media & Banner Management</h1>
          <p>Switch between a live Hero Video and an Image Carousel, and configure media, order, and transitions</p>
        </div>
        <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
          <button
            type="button"
            onClick={fetchData}
            className="btn-admin btn-admin-secondary"
            title="Refresh database records"
          >
            <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
            <span>Refresh</span>
          </button>
          <Link to="/" target="_blank" className="btn-admin btn-admin-primary">
            <ExternalLink size={14} />
            <span>Preview Live Homepage</span>
          </Link>
        </div>
      </header>

      <div className="admin-content-body">
        {flash && (
          <div className={`admin-alert admin-alert-${flash.type}`}>
            {flash.text}
          </div>
        )}

        {/* ============================================================
             1. HERO DISPLAY MODE SWITCHER (EXACT PHP CARD DESIGN)
             ============================================================ */}
        <div className="card-box" style={{ background: 'var(--bg-card-elevated)', border: '1px solid var(--border-gold-bright)', marginBottom: '2rem' }}>
          <div className="card-box-header" style={{ alignItems: 'flex-start' }}>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
                <h2 className="card-box-title" style={{ fontSize: '1.25rem' }}>Homepage Hero Presentation Mode</h2>
                {displayMode === 'video' ? (
                  <span
                    className="status-pill status-active"
                    style={{
                      background: 'rgba(214,181,106,0.18)',
                      borderColor: 'var(--gold-primary)',
                      color: 'var(--gold-light)',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '5px'
                    }}
                  >
                    ● LIVE ON HOMEPAGE: CINEMATIC VIDEO
                  </span>
                ) : (
                  <span
                    className="status-pill status-active"
                    style={{
                      background: 'rgba(46,125,50,0.18)',
                      borderColor: '#4CAF50',
                      color: '#A5D6A7',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '5px'
                    }}
                  >
                    ● LIVE ON HOMEPAGE: BANNER CAROUSEL
                  </span>
                )}
              </div>
              <p style={{ margin: '0.4rem 0 0', fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                Instant 1-click toggle. Click any option card below to immediately change what patrons see when they land on your homepage.
              </p>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '1.25rem', marginTop: '0.75rem' }}>
            {/* Option A: Image Banner Carousel */}
            <div
              onClick={() => handleModeSwitch('banner')}
              style={{
                position: 'relative',
                padding: '1.5rem',
                borderRadius: '8px',
                cursor: 'pointer',
                border: displayMode === 'banner' ? '2px solid var(--gold-primary)' : '2px solid var(--border-gold)',
                background: displayMode === 'banner' ? 'rgba(214, 181, 106, 0.08)' : 'var(--bg-card)',
                boxShadow: displayMode === 'banner' ? '0 0 0 1px var(--gold-primary), 0 8px 24px rgba(0,0,0,0.25)' : 'none',
                transition: 'all 0.2s ease'
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.8rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                  <div
                    style={{
                      width: 40,
                      height: 40,
                      borderRadius: '8px',
                      background: displayMode === 'banner' ? 'var(--gold-primary)' : 'rgba(214, 181, 106, 0.12)',
                      color: displayMode === 'banner' ? '#17150F' : 'var(--gold-primary)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center'
                    }}
                  >
                    <Image size={22} />
                  </div>
                  <div>
                    <h3 style={{ margin: 0, fontSize: '1.05rem', color: 'var(--text-primary)', fontWeight: 700 }}>
                      Image Banner Carousel
                    </h3>
                    <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                      {banners.length} Active Slides
                    </div>
                  </div>
                </div>

                <div
                  style={{
                    width: 22,
                    height: 22,
                    borderRadius: '50%',
                    border: displayMode === 'banner' ? '6px solid var(--gold-primary)' : '2px solid var(--border-gold)',
                    background: '#151918'
                  }}
                />
              </div>

              <p style={{ color: 'var(--text-muted)', fontSize: '0.8rem', lineHeight: 1.5, marginBottom: '1.25rem' }}>
                Displays a curated sequence of promotional slides with smooth crossfades, clickable promotional links, and customized headlines.
              </p>

              <div>
                {displayMode === 'banner' ? (
                  <span
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '5px',
                      color: '#A5D6A7',
                      fontSize: '0.78rem',
                      fontWeight: 700
                    }}
                  >
                    <CheckCircle size={15} /> Currently Active on Storefront
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleModeSwitch('banner');
                    }}
                    className="btn-admin btn-admin-primary"
                    style={{ padding: '0.45rem 0.9rem', fontSize: '0.75rem' }}
                  >
                    Activate Banner Carousel &rarr;
                  </button>
                )}
              </div>
            </div>

            {/* Option B: Cinematic Hero Video */}
            <div
              onClick={() => handleModeSwitch('video')}
              style={{
                position: 'relative',
                padding: '1.5rem',
                borderRadius: '8px',
                cursor: 'pointer',
                border: displayMode === 'video' ? '2px solid var(--gold-primary)' : '2px solid var(--border-gold)',
                background: displayMode === 'video' ? 'rgba(214, 181, 106, 0.08)' : 'var(--bg-card)',
                boxShadow: displayMode === 'video' ? '0 0 0 1px var(--gold-primary), 0 8px 24px rgba(0,0,0,0.25)' : 'none',
                transition: 'all 0.2s ease'
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.8rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                  <div
                    style={{
                      width: 40,
                      height: 40,
                      borderRadius: '8px',
                      background: displayMode === 'video' ? 'var(--gold-primary)' : 'rgba(214, 181, 106, 0.12)',
                      color: displayMode === 'video' ? '#17150F' : 'var(--gold-primary)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center'
                    }}
                  >
                    <Video size={22} />
                  </div>
                  <div>
                    <h3 style={{ margin: 0, fontSize: '1.05rem', color: 'var(--text-primary)', fontWeight: 700 }}>
                      Cinematic Ambient Video
                    </h3>
                    <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                      HD Video Loop
                    </div>
                  </div>
                </div>

                <div
                  style={{
                    width: 22,
                    height: 22,
                    borderRadius: '50%',
                    border: displayMode === 'video' ? '6px solid var(--gold-primary)' : '2px solid var(--border-gold)',
                    background: '#151918'
                  }}
                />
              </div>

              <p style={{ color: 'var(--text-muted)', fontSize: '0.8rem', lineHeight: 1.5, marginBottom: '1.25rem' }}>
                Displays high-definition ambient luxury optical film with sound controls, prestigious atelier atmosphere, and Bilimora branding.
              </p>

              <div>
                {displayMode === 'video' ? (
                  <span
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '5px',
                      color: 'var(--gold-light)',
                      fontSize: '0.78rem',
                      fontWeight: 700
                    }}
                  >
                    <CheckCircle size={15} /> Currently Active on Storefront
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleModeSwitch('video');
                    }}
                    className="btn-admin btn-admin-primary"
                    style={{ padding: '0.45rem 0.9rem', fontSize: '0.75rem' }}
                  >
                    Activate Hero Video &rarr;
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* ============================================================
             2. HERO VIDEO CONFIGURATION PANEL
             ============================================================ */}
        <div className="card-box" style={{ marginBottom: '2rem' }}>
          <div className="card-box-header">
            <h2 className="card-box-title" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Video size={18} style={{ color: 'var(--gold-primary)' }} />
              Cinematic Ambient Video Settings
            </h2>
            {displayMode === 'video' && (
              <span className="status-pill status-delivered">BROADCASTING LIVE</span>
            )}
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '2rem' }}>
            {/* Video Player Preview */}
            <div>
              <div
                style={{
                  position: 'relative',
                  width: '100%',
                  borderRadius: '6px',
                  overflow: 'hidden',
                  background: '#000',
                  border: '1px solid var(--border-gold)',
                  marginBottom: '1rem'
                }}
              >
                <video
                  src={videoSettings.url}
                  poster={videoSettings.poster}
                  controls
                  loop
                  muted
                  playsInline
                  style={{ width: '100%', maxHeight: '280px', display: 'block', objectFit: 'cover' }}
                />
              </div>

              <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>Quick Video Selectors:</span>
                <button
                  type="button"
                  onClick={() => setVideoSettings({ ...videoSettings, url: '/uploads/videos/rp_vid_6ad2315b735b48.59298462.mp4' })}
                  className="btn-admin btn-admin-secondary"
                  style={{ padding: '0.2rem 0.5rem', fontSize: '0.7rem' }}
                >
                  Video Reel 1 (Atelier)
                </button>
                <button
                  type="button"
                  onClick={() => setVideoSettings({ ...videoSettings, url: '/uploads/videos/rp_vid_6ad22fa971d392.14413929.mp4' })}
                  className="btn-admin btn-admin-secondary"
                  style={{ padding: '0.2rem 0.5rem', fontSize: '0.7rem' }}
                >
                  Video Reel 2 (Optical Craft)
                </button>
              </div>
            </div>

            {/* Video Form Controls */}
            <form onSubmit={handleSaveVideoSettings}>
              <div className="form-group">
                <label className="form-label">Video Stream Path or HTTPS URL</label>
                <input
                  type="text"
                  className="form-control"
                  value={videoSettings.url}
                  onChange={(e) => setVideoSettings({ ...videoSettings, url: e.target.value })}
                  placeholder="/uploads/videos/... or https://..."
                  required
                />
                <div className="pf-hint">Direct MP4 or WebM video file accessible by browsers.</div>
              </div>

              <div className="form-group">
                <label className="form-label">Fallback Poster Image URL</label>
                <input
                  type="text"
                  className="form-control"
                  value={videoSettings.poster}
                  onChange={(e) => setVideoSettings({ ...videoSettings, poster: e.target.value })}
                  placeholder="/assets/images/banners/hero_slide_1.svg"
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                <div className="form-group">
                  <label className="form-label">Overlay Headline</label>
                  <input
                    type="text"
                    className="form-control"
                    value={videoSettings.title}
                    onChange={(e) => setVideoSettings({ ...videoSettings, title: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Button Action Link</label>
                  <input
                    type="text"
                    className="form-control"
                    value={videoSettings.btnUrl}
                    onChange={(e) => setVideoSettings({ ...videoSettings, btnUrl: e.target.value })}
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Narrative Subtitle</label>
                <textarea
                  rows={2}
                  className="form-control"
                  value={videoSettings.subtitle}
                  onChange={(e) => setVideoSettings({ ...videoSettings, subtitle: e.target.value })}
                />
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '1rem' }}>
                <button
                  type="submit"
                  disabled={savingSettings}
                  className="btn-admin btn-admin-primary"
                >
                  <Save size={14} />
                  <span>{savingSettings ? 'Saving...' : 'Save Video Configuration'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>

        {/* ============================================================
             3. BANNER CAROUSEL SLIDES MANAGEMENT
             ============================================================ */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.6fr', gap: '2rem' }}>
          {/* Add Slide Form Box */}
          <div className="card-box">
            <div className="card-box-header">
              <h2 className="card-box-title">Create Carousel Slide</h2>
            </div>

            <form onSubmit={handleAddBanner}>
              <div className="form-group">
                <label className="form-label">Headline Title *</label>
                <input
                  type="text"
                  className="form-control"
                  value={bannerTitle}
                  onChange={(e) => setBannerTitle(e.target.value)}
                  placeholder="e.g. Master Crafted Eyewear"
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Subtitle Caption</label>
                <input
                  type="text"
                  className="form-control"
                  value={bannerSubtitle}
                  onChange={(e) => setBannerSubtitle(e.target.value)}
                  placeholder="Handmade Japanese Titanium & Acetate"
                />
              </div>

              <div className="form-group">
                <label className="form-label">Slide Visual (SVG / Image URL)</label>
                <input
                  type="text"
                  className="form-control"
                  value={bannerImage}
                  onChange={(e) => setBannerImage(e.target.value)}
                />
                <div className="pf-hint">
                  Available presets: <code>/assets/images/banners/hero_slide_1.svg</code> through <code>5.svg</code>
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Destination Link</label>
                <input
                  type="text"
                  className="form-control"
                  value={bannerLink}
                  onChange={(e) => setBannerLink(e.target.value)}
                  placeholder="/shop"
                />
              </div>

              <div className="form-group">
                <label className="form-label">Sequence Order</label>
                <input
                  type="number"
                  className="form-control"
                  value={bannerOrder}
                  onChange={(e) => setBannerOrder(e.target.value)}
                />
              </div>

              <button type="submit" className="btn-admin btn-admin-primary" style={{ width: '100%', marginTop: '0.5rem' }}>
                <Plus size={14} /> Add Hero Slide
              </button>
            </form>
          </div>

          {/* Active Carousel Slides List */}
          <div className="card-box">
            <div className="card-box-header">
              <h2 className="card-box-title">Active Carousel Slides ({banners.length})</h2>
              {displayMode === 'banner' && (
                <span className="status-pill status-delivered">BROADCASTING LIVE</span>
              )}
            </div>

            <div style={{ overflowX: 'auto' }}>
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Visual Preview</th>
                    <th>Slide Title & Link</th>
                    <th>Order</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {banners.length > 0 ? (
                    banners.map((b) => (
                      <tr key={b.id}>
                        <td style={{ width: 120 }}>
                          <div className="admin-banner-thumb" style={{ width: 100, height: 48, background: '#121614', border: '1px solid var(--border-gold)', borderRadius: 4, overflow: 'hidden' }}>
                            <img
                              src={b.image_url || b.image_path}
                              alt={b.title}
                              style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                              onError={(e) => {
                                (e.target as HTMLImageElement).src = '/assets/images/banners/hero_slide_1.svg';
                              }}
                            />
                          </div>
                        </td>
                        <td>
                          <strong>{b.title}</strong>
                          {b.subtitle && (
                            <div style={{ fontSize: '0.72rem', color: 'var(--admin-text-muted)' }}>
                              {b.subtitle}
                            </div>
                          )}
                          <div style={{ fontSize: '0.68rem', color: 'var(--gold-primary)', marginTop: 2 }}>
                            🔗 {b.target_url || b.link_url || '/shop'}
                          </div>
                        </td>
                        <td>{b.display_order ?? 1}</td>
                        <td>
                          <button
                            type="button"
                            onClick={() => handleDeleteBanner(b.id)}
                            className="btn-admin btn-admin-danger"
                            style={{ padding: '0.3rem 0.5rem', fontSize: '0.72rem' }}
                            title="Remove Slide"
                          >
                            <Trash2 size={12} />
                          </button>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={4} style={{ textAlign: 'center', padding: '3rem', color: 'var(--admin-text-muted)' }}>
                        {loading ? 'Retrieving hero banners...' : 'No carousel slides configured.'}
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};
