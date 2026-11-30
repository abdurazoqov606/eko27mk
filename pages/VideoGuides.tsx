import React, { useState, useEffect } from 'react';
import { db } from '../firebase';
import { collection, query, orderBy, onSnapshot } from 'firebase/firestore';
import { Video as VideoIcon, Play, X, AlertCircle, ExternalLink } from 'lucide-react';
import { EcoVideo } from '../types';

const VideoGuides: React.FC = () => {
  const [videos, setVideos] = useState<EcoVideo[]>([]);
  const [selectedVideo, setSelectedVideo] = useState<EcoVideo | null>(null);

  useEffect(() => {
    const unsubVideos = onSnapshot(query(collection(db, "video_guides"), orderBy("timestamp", "desc")), (s) => {
      setVideos(s.docs.map(d => ({ id: d.id, ...d.data() } as EcoVideo)));
    });
    return () => unsubVideos();
  }, []);

  const getYouTubeId = (url: string) => {
    if (!url) return null;
    const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=|shorts\/)([^#&?]{11}).*/;
    const match = url.match(regExp);
    return (match && match[2].length === 11) ? match[2] : null;
  };

  const getEmbedUrl = (url: string) => {
    const videoId = getYouTubeId(url);
    if (!videoId) return "";
    const origin = window.location.origin;
    return `https://www.youtube.com/embed/${videoId}?autoplay=1&rel=0&enablejsapi=1&origin=${origin}`;
  };

  const getWatchUrl = (url: string) => {
    const videoId = getYouTubeId(url);
    return videoId ? `https://www.youtube.com/watch?v=${videoId}` : url;
  };

  return (
    <div className="pt-2 pb-16 animate-fade-in">
      <div className="max-w-7xl mx-auto">
        <div className="flex items-center gap-3.5 mb-8">
          <div className="p-3 bg-blue-100 dark:bg-blue-500/15 text-blue-600 dark:text-blue-400 rounded-2xl shrink-0">
            <VideoIcon size={24} />
          </div>
          <div>
            <h2 className="text-2xl sm:text-4xl font-black text-slate-900 dark:text-white tracking-tight uppercase">
              EKO <span className="text-blue-600 dark:text-blue-400">Video Qo'llanmalar</span>
            </h2>
            <p className="text-slate-500 dark:text-slate-400 font-medium text-xs sm:text-sm mt-0.5">
              Tabiatni asrash bo'yicha qisqa va foydali video darsliklar.
            </p>
          </div>
        </div>

        {videos.length === 0 ? (
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-12 text-center border border-dashed border-slate-200 dark:border-white/10">
            <VideoIcon size={48} className="mx-auto text-slate-300 dark:text-slate-700 mb-4" />
            <p className="text-slate-500 dark:text-slate-400 font-bold uppercase text-xs tracking-wider">Hozircha videolar mavjud emas</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-7">
            {videos.map((video) => {
              const videoId = getYouTubeId(video.videoUrl);
              return (
                <div
                  key={video.id}
                  className="bg-white dark:bg-slate-900 rounded-3xl overflow-hidden shadow-lg border border-slate-200 dark:border-white/10 flex flex-col group"
                >
                  <button
                    type="button"
                    onClick={() => setSelectedVideo(video)}
                    className="aspect-video bg-slate-900 relative flex items-center justify-center overflow-hidden w-full text-left"
                  >
                    {videoId ? (
                      <img
                        src={`https://img.youtube.com/vi/${videoId}/maxresdefault.jpg`}
                        className="absolute inset-0 w-full h-full object-cover opacity-75 group-hover:scale-105 transition-transform duration-500"
                        alt={video.title}
                        onError={(e) => {
                          (e.target as HTMLImageElement).src = `https://img.youtube.com/vi/${videoId}/hqdefault.jpg`;
                        }}
                      />
                    ) : (
                      <div className="absolute inset-0 bg-gradient-to-br from-blue-600/20 to-transparent" />
                    )}
                    <div className="z-10 w-16 h-16 bg-white/15 backdrop-blur-md rounded-full flex items-center justify-center text-white group-hover:scale-110 transition-transform border border-white/25 shadow-xl">
                      <Play fill="currentColor" size={26} className="ml-0.5" />
                    </div>
                  </button>

                  <div className="p-5 sm:p-7 flex flex-col flex-grow">
                    <h4 className="text-lg sm:text-xl font-black text-slate-900 dark:text-white mb-2 tracking-tight group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                      {video.title}
                    </h4>
                    <p className="text-slate-600 dark:text-slate-400 font-medium text-sm leading-relaxed line-clamp-2 mb-6">
                      {video.description}
                    </p>
                    <div className="flex flex-col gap-2.5 mt-auto">
                      <button
                        type="button"
                        onClick={() => setSelectedVideo(video)}
                        className="w-full min-h-[44px] py-3 bg-blue-600 text-white rounded-2xl font-bold text-xs uppercase tracking-wider hover:bg-blue-500 shadow-md transition-all"
                      >
                        Tomosha qilish
                      </button>
                      <a
                        href={getWatchUrl(video.videoUrl)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="w-full min-h-[44px] py-3 bg-slate-100 dark:bg-white/5 text-slate-700 dark:text-slate-300 rounded-2xl font-bold text-xs uppercase tracking-wider hover:bg-slate-200 dark:hover:bg-white/10 border border-slate-200 dark:border-white/10 transition-all flex items-center justify-center gap-2"
                      >
                        <ExternalLink size={14} /> YouTube-da ochish
                      </a>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Player Modal */}
        {selectedVideo && (
          <div className="fixed inset-0 z-[300] flex items-center justify-center p-3 sm:p-8">
            <div className="absolute inset-0 bg-slate-950/90 backdrop-blur-xl" onClick={() => setSelectedVideo(null)} />
            <div className="relative w-full max-w-4xl aspect-video bg-black rounded-2xl sm:rounded-3xl overflow-hidden shadow-2xl border border-white/10 flex flex-col">
              <div className="absolute top-3 right-3 z-50 flex gap-2">
                <a
                  href={getWatchUrl(selectedVideo.videoUrl)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="min-h-[44px] px-3.5 bg-slate-900/80 hover:bg-emerald-600 text-white rounded-full transition-all border border-white/15 backdrop-blur-md flex items-center gap-2 text-xs font-bold uppercase"
                >
                  <ExternalLink size={16} /> <span className="hidden sm:inline">YouTube</span>
                </a>
                <button
                  type="button"
                  onClick={() => setSelectedVideo(null)}
                  aria-label="Yopish"
                  className="min-w-[44px] min-h-[44px] flex items-center justify-center bg-slate-900/80 hover:bg-rose-500 text-white rounded-full transition-all border border-white/15 backdrop-blur-md"
                >
                  <X size={20} />
                </button>
              </div>

              {getYouTubeId(selectedVideo.videoUrl) ? (
                <iframe
                  src={getEmbedUrl(selectedVideo.videoUrl)}
                  className="w-full h-full border-none"
                  title={selectedVideo.title}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                  allowFullScreen
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center text-white p-6 text-center">
                  <AlertCircle size={48} className="text-rose-500 mb-4" />
                  <h3 className="text-xl font-black uppercase">Video topilmadi</h3>
                  <p className="text-slate-400 text-sm mt-2 max-w-md">
                    Kiritilgan havola YouTube videosiga tegishli emas.
                  </p>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default VideoGuides;
