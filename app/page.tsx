'use client';

import { useState } from 'react';
import { Header, SearchBar, ProductGrid, ProductCard } from '@/components';

export default function Home() {
  const [searchQuery, setSearchQuery] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSearch = (query: string) => {
    setSearchQuery(query);
    setIsLoading(true);

    // Simulate API call delay
    setTimeout(() => {
      setIsLoading(false);
    }, 1000);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />

      <main>
        {/* Hero Section */}
        <div className="bg-white py-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <h1 className="text-4xl font-bold text-gray-900 mb-4">
              Discover Amazing Products
            </h1>
            <p className="text-xl text-gray-600 mb-8">
              Search through our curated collection of quality items
            </p>
            <SearchBar onSearch={handleSearch} />
          </div>
        </div>

        {/* Search Results */}
        <section>

        </section>
      </main>
    </div>
  );
}
