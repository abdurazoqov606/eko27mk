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
    <div className="pt-2 pb-16 animate-fade-in text-white">
      <div className="max-w-7xl mx-auto">
        <div className="flex items-center gap-3.5 mb-8">
          <div className="p-3 bg-[#C6F432] text-[#0B0B0C] rounded-2xl shrink-0">
            <VideoIcon size={24} />
          </div>
          <div>
            <h2 className="font-display text-2xl sm:text-4xl font-black text-white tracking-tight">
              EKO <span className="text-[#C6F432]">Video Qo'llanmalar</span>
            </h2>
            <p className="text-white/60 font-medium text-xs sm:text-sm mt-0.5">
              Tabiatni asrash bo'yicha qisqa va foydali video darsliklar.
            </p>
          </div>
        </div>

        {videos.length === 0 ? (
          <div className="bg-[#141416] rounded-3xl p-12 text-center border border-dashed border-white/15">
            <VideoIcon size={48} className="mx-auto text-white/25 mb-4" />
            <p className="text-white/55 font-bold text-sm">Hozircha videolar mavjud emas</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-7">
            {videos.map((video) => {
              const videoId = getYouTubeId(video.videoUrl);
              return (
                <div
                  key={video.id}
                  className="bg-[#141416] rounded-3xl overflow-hidden border border-white/10 hover:border-[#C6F432]/40 transition-colors flex flex-col group"
                >
                  <button
                    type="button"
                    onClick={() => setSelectedVideo(video)}
                    className="aspect-video bg-[#0B0B0C] relative flex items-center justify-center overflow-hidden w-full text-left"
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
                      <div className="absolute inset-0 bg-gradient-to-br from-[#C6F432]/20 to-transparent" />
                    )}
                    <div className="z-10 w-16 h-16 bg-[#C6F432] text-[#0B0B0C] rounded-full flex items-center justify-center group-hover:scale-110 transition-transform shadow-xl">
                      <Play fill="currentColor" size={26} className="ml-0.5" />
                    </div>
                  </button>

                  <div className="p-5 sm:p-7 flex flex-col flex-grow">
                    <h4 className="text-lg sm:text-xl font-bold text-white mb-2 tracking-tight group-hover:text-[#C6F432] transition-colors">
                      {video.title}
                    </h4>
                    <p className="text-white/60 font-medium text-sm leading-relaxed line-clamp-2 mb-6">
                      {video.description}
                    </p>
                    <div className="flex flex-col gap-2.5 mt-auto">
                      <button
                        type="button"
                        onClick={() => setSelectedVideo(video)}
                        className="w-full min-h-[44px] py-3 bg-[#C6F432] hover:bg-[#d5f75c] text-[#0B0B0C] rounded-xl font-bold text-xs transition-colors"
                      >
                        Tomosha qilish
                      </button>
                      <a
                        href={getWatchUrl(video.videoUrl)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="w-full min-h-[44px] py-3 bg-white/5 text-white hover:border-[#C6F432]/50 hover:text-[#C6F432] rounded-xl font-bold text-xs border border-white/15 transition-colors flex items-center justify-center gap-2"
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
            <div className="absolute inset-0 bg-black/90 backdrop-blur-xl" onClick={() => setSelectedVideo(null)} />
            <div className="relative w-full max-w-4xl aspect-video bg-black rounded-2xl sm:rounded-3xl overflow-hidden shadow-2xl border border-white/15 flex flex-col">
              <div className="absolute top-3 right-3 z-50 flex gap-2">
                <a
                  href={getWatchUrl(selectedVideo.videoUrl)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="min-h-[44px] px-3.5 bg-[#0B0B0C]/85 hover:bg-[#C6F432] text-white hover:text-[#0B0B0C] rounded-full transition-colors border border-white/20 backdrop-blur-md flex items-center gap-2 text-xs font-bold"
                >
                  <ExternalLink size={16} /> <span className="hidden sm:inline">YouTube</span>
                </a>
                <button
                  type="button"
                  onClick={() => setSelectedVideo(null)}
                  aria-label="Yopish"
                  className="min-w-[44px] min-h-[44px] flex items-center justify-center bg-[#0B0B0C]/85 hover:bg-rose-500 text-white rounded-full transition-colors border border-white/20 backdrop-blur-md"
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
                  <AlertCircle size={48} className="text-rose-400 mb-4" />
                  <h3 className="text-xl font-bold">Video topilmadi</h3>
                  <p className="text-white/60 text-sm mt-2 max-w-md">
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
