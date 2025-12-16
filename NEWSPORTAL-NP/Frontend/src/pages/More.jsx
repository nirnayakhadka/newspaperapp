import React, { useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

function More() {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
 
  // Base URL for your backend
  const BASE_URL = 'http://localhost:5000';

  // Helper function to construct correct image URL
  const getImageUrl = (imagePath) => {
    if (!imagePath) {
      return 'https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?w=1200&h=800&fit=crop';
    }

    // If it's already a full URL, return it
    if (imagePath.startsWith('http')) {
      return imagePath;
    }

    // Extract just the filename from the full path
    // Handle Windows path: C:\Users\...\backend\public\more\filename.png
    let filename = imagePath;
    
    // If path contains 'public\more\' or 'public/more/', extract everything after it
    if (imagePath.includes('public\\more\\')) {
      filename = imagePath.split('public\\more\\')[1];
    } else if (imagePath.includes('public/more/')) {
      filename = imagePath.split('public/more/')[1];
    } else if (imagePath.includes('more\\')) {
      filename = imagePath.split('more\\')[1];
    } else if (imagePath.includes('more/')) {
      filename = imagePath.split('more/')[1];
    }

    // Remove any leading slashes or backslashes
    filename = filename.replace(/^[\\\/]+/, '');

    // Construct the URL
    return `${BASE_URL}/more/${filename}`;
  };

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const response = await fetch(`${BASE_URL}/api/more`);
        
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        const data = await response.json();
        
        // Check if we have data
        if (!data || data.length === 0) {
          setError('No news items found');
          setLoading(false);
          return;
        }
        
        setItems(data);
        setError(null);
      } catch (err) {
        console.error('Error fetching data:', err);
        setError('Failed to load news. Please try again later.');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  // Loading state
  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-indigo-600 mx-auto mb-4"></div>
          <div className="text-2xl font-bold text-gray-800">लोड हुँदैछ...</div>
        </div>
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center bg-white rounded-xl shadow-xl p-8">
          <div className="text-red-500 text-5xl mb-4">⚠️</div>
          <div className="text-2xl font-bold text-gray-800 mb-2">त्रुटि</div>
          <div className="text-gray-600">{error}</div>
        </div>
      </div>
    );
  }

  // Empty state
  if (items.length === 0) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center bg-white rounded-xl shadow-xl p-8">
          <div className="text-gray-400 text-5xl mb-4">📰</div>
          <div className="text-2xl font-bold text-gray-800 mb-2">कुनै समाचार फेला परेन</div>
          <div className="text-gray-600">कृपया पछि फेरि प्रयास गर्नुहोस्</div>
        </div>
      </div>
    );
  }

  // Prepare data for different sections
  const sideNews = items.slice(0, 3).map(item => ({
    id: item.id,
    title: item.title_np || item.title || 'शीर्षक उपलब्ध छैन',
    category: item.tag_np || item.tag || "समाचार",
    image: getImageUrl(item.image)
  }));

  const mainNews = items[3] ? {
    title: items[3].title_np || items[3].title || 'शीर्षक उपलब्ध छैन',
    image: getImageUrl(items[3].image),
    description: items[3].subtitle_np || items[3].description_np?.substring(0, 150) || items[3].description?.substring(0, 150) || 'विवरण उपलब्ध छैन'
  } : null;

  const rightSideNews = items.slice(4, 7).map(item => ({
    id: item.id,
    title: item.title_np || item.title || 'शीर्षक उपलब्ध छैन',
    category: item.tag_np || item.tag || "समाचार",
    image: getImageUrl(item.image)
  }));

  const featuredNews = items[7] ? {
    title: items[7].title_np || items[7].title || 'शीर्षक उपलब्ध छैन',
    image: getImageUrl(items[7].image),
    description: items[7].subtitle_np || items[7].description_np?.substring(0, 200) || items[7].description?.substring(0, 200) || 'विवरण उपलब्ध छैन',
    date: items[7].date ? new Date(items[7].date).toLocaleDateString('ne-NP') : 'मिति उपलब्ध छैन',
    tags: items[7].tag_np ? items[7].tag_np.split(',').map(t => t.trim()) : (items[7].tag ? items[7].tag.split(',').map(t => t.trim()) : ["समाचार"])
  } : null;

  const carouselItems = items.slice(8, 20).map(item => ({
    id: item.id,
    title: item.title_np || item.title || 'शीर्षक उपलब्ध छैन',
    image: getImageUrl(item.image),
    category: item.tag_np || item.tag || "समाचार"
  }));

  const extraMiddleNews = items.slice(14, 16).map(item => ({
    id: item.id,
    title: item.title_np || item.title || 'शीर्षक उपलब्ध छैन',
    image: getImageUrl(item.image),
    category: item.tag_np || item.tag || "समाचार"
  }));

  const nextSlide = () => setCurrentSlide(prev => (prev + 3 >= carouselItems.length ? 0 : prev + 3));
  const prevSlide = () => setCurrentSlide(prev => (prev - 3 < 0 ? Math.max(0, carouselItems.length - 3) : prev - 3));

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto px-6 sm:px-12 lg:px-20 xl:px-32 py-8 lg:py-10">
        {/* Section 1: शीर्ष समाचार */}
        <section className="mb-12 lg:mb-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Left Sidebar */}
            <div className="lg:col-span-3 space-y-5">
              {sideNews.map(news => (
                <div key={news.id} className="bg-white rounded-xl shadow-lg overflow-hidden group cursor-pointer hover:shadow-2xl transition-shadow">
                  <img 
                    src={news.image} 
                    alt={news.title} 
                    className="w-full h-40 object-cover group-hover:scale-105 transition-transform duration-300"
                    onError={(e) => {
                      e.target.src = 'https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?w=800&h=400&fit=crop';
                    }}
                  />
                  <div className="p-4 lg:p-5">
                    <span className="text-xs font-bold text-indigo-600 uppercase tracking-wider">{news.category}</span>
                    <h3 className="mt-2 text-base lg:text-lg font-bold text-gray-800 leading-tight group-hover:text-indigo-600 transition-colors">{news.title}</h3>
                  </div>
                </div>
              ))}
            </div>

            {/* Center - Main + Extra Cards */}
            <div className="lg:col-span-6 space-y-6">
              {/* Main Big News */}
              {mainNews && (
                <div className="bg-white rounded-xl shadow-xl overflow-hidden group cursor-pointer hover:shadow-2xl transition-shadow">
                  <img 
                    src={mainNews.image} 
                    alt={mainNews.title} 
                    className="w-full h-56 lg:h-80 object-cover group-hover:scale-105 transition-transform duration-300"
                    onError={(e) => {
                      e.target.src = 'https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?w=1200&h=800&fit=crop';
                    }}
                  />
                  <div className="p-5 lg:p-6">
                    <span className="text-xs font-bold text-purple-600 uppercase tracking-wider">मुख्य समाचार</span>
                    <h2 className="mt-3 text-xl lg:text-2xl font-bold text-gray-900 leading-tight group-hover:text-purple-600 transition-colors">{mainNews.title}</h2>
                    <p className="mt-3 text-gray-700 text-sm lg:text-base leading-relaxed hidden sm:block">{mainNews.description}</p>
                  </div>
                </div>
              )}

              {/* Two Extra Middle Cards */}
              {extraMiddleNews.length > 0 && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-7">
                  {extraMiddleNews.map((item) => (
                    <div key={item.id} className="bg-white rounded-xl shadow-lg overflow-hidden group cursor-pointer hover:shadow-2xl transition-shadow">
                      <img 
                        src={item.image} 
                        alt={item.title} 
                        className="w-full h-44 object-cover group-hover:scale-105 transition-transform duration-300"
                        onError={(e) => {
                          e.target.src = 'https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?w=1200&h=800&fit=crop';
                        }}
                      />
                      <div className="p-4 lg:p-5">
                        <span className="text-xs font-bold text-orange-600 uppercase tracking-wider">{item.category}</span>
                        <h3 className="mt-2 text-lg font-bold text-gray-800 leading-tight group-hover:text-orange-600 transition-colors">{item.title}</h3>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Right Sidebar */}
            <div className="lg:col-span-3 space-y-5">
              {rightSideNews.map(news => (
                <div key={news.id} className="bg-white rounded-xl shadow-lg overflow-hidden group cursor-pointer hover:shadow-2xl transition-shadow">
                  <img 
                    src={news.image} 
                    alt={news.title} 
                    className="w-full h-40 object-cover group-hover:scale-105 transition-transform duration-300"
                    onError={(e) => {
                      e.target.src = 'https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?w=800&h=400&fit=crop';
                    }}
                  />
                  <div className="p-4 lg:p-5">
                    <span className="text-xs font-bold text-teal-600 uppercase tracking-wider">{news.category}</span>
                    <h3 className="mt-2 text-base lg:text-lg font-bold text-gray-800 leading-tight group-hover:text-teal-600 transition-colors">{news.title}</h3>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Section 2: विशेष + Carousel */}
        <section className="mb-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10">
            {/* Ads Sidebar */}
            <div className="lg:col-span-3 order-2 lg:order-1">
              <div className="sticky top-20 space-y-6">
                <div className="bg-amber-50 border-4 border-amber-400 rounded-2xl p-5 text-center shadow-lg">
                  <p className="text-lg font-bold text-amber-800 mb-3">विज्ञापन</p>
                  <div className="bg-white rounded-xl p-10 shadow-inner">
                    <p className="text-gray-600 text-xl font-bold">यहाँ तपाईंको विज्ञापन</p>
                  </div>
                </div>
                <div className="bg-gradient-to-br from-pink-500 to-rose-500 rounded-2xl p-8 text-white text-center shadow-xl">
                  <p className="text-xl font-bold">विशेष अफर!</p>
                  <p className="mt-2 text-3xl font-black">५०% छुट</p>
                </div>
              </div>
            </div>

            {/* Main Content */}
            <div className="lg:col-span-9 order-1 lg:order-2">
              <h2 className="text-2xl lg:text-3xl font-bold text-gray-800 mb-6 text-right">विशेष समाचार</h2>

              {/* Featured Big Card */}
              {featuredNews && (
                <div className="bg-white rounded-2xl shadow-2xl overflow-hidden mb-10 hover:shadow-3xl transition-shadow">
                  <img 
                    src={featuredNews.image} 
                    alt={featuredNews.title} 
                    className="w-full h-64 lg:h-96 object-cover hover:scale-105 transition-transform duration-500"
                    onError={(e) => {
                      e.target.src = 'https://images.unsplash.com/photo-1519389950473-47ba27d9f5e88?w=1200&h=700&fit=crop';
                    }}
                  />
                  <div className="p-6 lg:p-10 bg-gradient-to-b from-gray-50 to-white">
                    <div className="flex flex-col sm:flex-row justify-between items-start mb-4 gap-4">
                      <span className="bg-gradient-to-r from-indigo-600 to-purple-600 text-white px-4 py-2 rounded-full text-sm font-bold">विशेष कभर स्टोरी</span>
                      <div className="text-right">
                        <p className="text-gray-600 font-medium">{featuredNews.date}</p>
                        <div className="flex gap-2 mt-2 justify-end flex-wrap">
                          {featuredNews.tags.map((tag, i) => (
                            <span key={i} className="text-xs lg:text-sm text-indigo-600 font-semibold">#{tag}</span>
                          ))}
                        </div>
                      </div>
                    </div>
                    <h2 className="text-2xl lg:text-4xl font-extrabold text-gray-900 mb-4 leading-tight">{featuredNews.title}</h2>
                    <p className="text-lg text-gray-700 leading-relaxed">{featuredNews.description}</p>
                  </div>
                </div>
              )}

              {/* Trending Carousel */}
              {carouselItems.length > 0 && (
                <div>
                  <h3 className="text-2xl font-bold text-gray-800 mb-6 text-center">ट्रेन्डिङ समाचार</h3>

                  {/* Mobile: Horizontal Scroll, Desktop: Grid */}
                  <div className="flex overflow-x-auto snap-x snap-mandatory scrollbar-hide gap-4 pb-4 -mx-4 px-4 md:mx-0 md:px-0 md:grid md:grid-cols-3">
                    {carouselItems.slice(currentSlide, currentSlide + 3).map(item => (
                      <div key={item.id} className="w-[80vw] md:w-full flex-shrink-0 snap-center md:snap-normal bg-white rounded-2xl shadow-xl overflow-hidden cursor-pointer hover:shadow-2xl transition-shadow group">
                        <img 
                          src={item.image} 
                          alt={item.title} 
                          className="w-full h-56 object-cover group-hover:scale-105 transition-transform duration-300"
                          onError={(e) => {
                            e.target.src = 'https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?w=800&h=600&fit=crop';
                          }}
                        />
                        <div className="p-5">
                          <span className="text-sm font-bold text-teal-600 uppercase tracking-wider">{item.category}</span>
                          <h3 className="mt-3 text-lg font-bold text-gray-800 leading-tight group-hover:text-teal-600 transition-colors">{item.title}</h3>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Desktop Navigation */}
                  {carouselItems.length > 3 && (
                    <div className="hidden md:flex justify-center items-center gap-4 mt-8">
                      <button 
                        onClick={prevSlide} 
                        className="bg-white rounded-full p-3 shadow-xl hover:bg-gray-100 transition-colors"
                        aria-label="Previous slide"
                      >
                        <ChevronLeft className="w-7 h-7" />
                      </button>
                      <div className="flex gap-3">
                        {Array.from({ length: Math.ceil(carouselItems.length / 3) }).map((_, i) => (
                          <button
                            key={i}
                            onClick={() => setCurrentSlide(i * 3)}
                            className={`h-3 rounded-full transition-all ${currentSlide === i * 3 ? 'w-12 bg-indigo-600' : 'w-3 bg-gray-300'}`}
                            aria-label={`Go to slide ${i + 1}`}
                          />
                        ))}
                      </div>
                      <button 
                        onClick={nextSlide} 
                        className="bg-white rounded-full p-3 shadow-xl hover:bg-gray-100 transition-colors"
                        aria-label="Next slide"
                      >
                        <ChevronRight className="w-7 h-7" />
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </section>
      </div>

      {/* Hide scrollbar but keep functionality */}
      <style jsx>{`
        .scrollbar-hide {
          -ms-overflow-style: none;
          scrollbar-width: none;
        }
        .scrollbar-hide::-webkit-scrollbar {
          display: none;
        }
      `}</style>
    </div>
  );
}

export default More;