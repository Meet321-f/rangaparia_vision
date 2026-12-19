import React, { useEffect, useState } from 'react';
import { supabase, isSupabaseConfigured } from '../lib/supabase';
import { Product, Brand, Banner, Offer } from '../types/database';
import { Header } from '../components/common/Header';
import { HeroVideo } from '../components/home/HeroVideo';
import { HeroSlider } from '../components/home/HeroSlider';
import { BrandMarquee } from '../components/home/BrandMarquee';
import { FeaturedFrames } from '../components/home/FeaturedFrames';
import { FrameShapeSection } from '../components/home/FrameShapeSection';
import { AppointmentPromo } from '../components/home/AppointmentPromo';
import { AnimatedBrandTier } from '../components/home/AnimatedBrandTier';
import { OffersSection } from '../components/home/OffersSection';
import { WhyChooseUs } from '../components/home/WhyChooseUs';
import { Footer } from '../components/common/Footer';
import { useScrollReveal } from '../hooks/useSiteMotion';

export const Home: React.FC = () => {
  useScrollReveal();
  const [banners, setBanners] = useState<Banner[]>([]);
  const [brands, setBrands] = useState<Brand[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [offers, setOffers] = useState<Offer[]>([]);
  const [isHeroVideoMode, setIsHeroVideoMode] = useState<boolean>(() => {
    const saved = typeof window !== 'undefined' ? localStorage.getItem('rangparia_hero_mode') : null;
    if (saved) return saved === 'video';
    return true; // default
  });
  const [isMobileViewport, setIsMobileViewport] = useState<boolean>(() => {
    return typeof window !== 'undefined' ? window.matchMedia('(max-width: 767px)').matches : false;
  });

  useEffect(() => {
    const mql = window.matchMedia('(max-width: 767px)');
    const handleViewportChange = (e: MediaQueryListEvent | MediaQueryList) => {
      setIsMobileViewport(e.matches);
    };
    handleViewportChange(mql);
    if (mql.addEventListener) {
      mql.addEventListener('change', handleViewportChange);
    } else {
      mql.addListener(handleViewportChange);
    }
    return () => {
      if (mql.removeEventListener) {
        mql.removeEventListener('change', handleViewportChange);
      } else {
        mql.removeListener(handleViewportChange);
      }
    };
  }, []);

  useEffect(() => {
    // Listen to real-time hero mode changes from admin panel
    const handleSync = (e: any) => {
      const mode = e.detail || (typeof window !== 'undefined' ? localStorage.getItem('rangparia_hero_mode') : null);
      if (mode) {
        setIsHeroVideoMode(mode === 'video');
      }
    };
    window.addEventListener('hero_mode_changed', handleSync);
    window.addEventListener('storage', handleSync);

    async function loadData() {
      if (isSupabaseConfigured) {
        try {
          const [bannerRes, brandRes, prodRes, offerRes, settingRes] = await Promise.all([
            supabase.from('banners').select('*').eq('is_active', true).order('display_order'),
            supabase.from('brands').select('*').eq('is_active', true).order('display_order'),
            supabase.from('products').select('*, brand:brands(*), product_images(*)').eq('is_active', true).order('id'),
            supabase.from('offers').select('*').eq('is_active', true),
            supabase.from('site_settings').select('setting_value').eq('setting_key', 'hero_display_mode').maybeSingle()
          ]);
          if (bannerRes.data) setBanners(bannerRes.data);
          if (brandRes.data) setBrands(brandRes.data);
          if (prodRes.data) setProducts(prodRes.data);
          if (offerRes.data) setOffers(offerRes.data);
          if (settingRes?.data?.setting_value) {
            const isVideo = settingRes.data.setting_value === 'video';
            setIsHeroVideoMode(isVideo);
            localStorage.setItem('rangparia_hero_mode', settingRes.data.setting_value);
          }
        } catch (e) {
          console.warn('Home data load error:', e);
        }
      }
    }
    loadData();

    return () => {
      window.removeEventListener('hero_mode_changed', handleSync);
      window.removeEventListener('storage', handleSync);
    };
  }, []);

  const toggleHeroMode = (isVideo: boolean) => {
    setIsHeroVideoMode(isVideo);
    const modeStr = isVideo ? 'video' : 'banner';
    localStorage.setItem('rangparia_hero_mode', modeStr);
    window.dispatchEvent(new CustomEvent('hero_mode_changed', { detail: modeStr }));
    if (isSupabaseConfigured) {
      (async () => {
        try {
          await supabase.from('site_settings').upsert({
            setting_key: 'hero_display_mode',
            setting_value: modeStr,
            setting_group: 'display'
          }, { onConflict: 'setting_key' });
        } catch {}
      })();
    }
  };

  // Desktop shows video (when video mode is active), Mobile always shows Banner Slider
  const showDesktopVideo = isHeroVideoMode && !isMobileViewport;

  return (
    <div className={`home-page-wrapper ${showDesktopVideo ? 'has-video-hero' : 'has-banner-hero'}`}>
      <Header hasVideoHero={showDesktopVideo} />
      {showDesktopVideo ? (
        <HeroVideo onSwitchToSlider={() => toggleHeroMode(false)} />
      ) : (
        <HeroSlider
          banners={banners}
          isMobileView={isMobileViewport}
          onSwitchToVideo={!isMobileViewport ? () => toggleHeroMode(true) : undefined}
        />
      )}
      <BrandMarquee brands={brands} />
      <FeaturedFrames products={products} />
      <FrameShapeSection />
      <AppointmentPromo />
      <AnimatedBrandTier brands={brands} />
      <OffersSection offers={offers} />
      <WhyChooseUs />
      <Footer />
    </div>
  );
};
