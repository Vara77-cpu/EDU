import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { 
  Download, FileText, File, Crown, Search, Filter, Lock, ExternalLink
} from 'lucide-react';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../components/ui/select';
import { toast } from 'sonner';

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

export default function ResourcesPage() {
  const { user, token } = useAuth();
  const { theme, mode } = useTheme();
  const [resources, setResources] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('all');
  const [fileType, setFileType] = useState('all');
  const [categories, setCategories] = useState([]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const resourcesRes = await fetch(`${API}/resources?mode=${mode}`);
        if (resourcesRes.ok) {
          setResources(await resourcesRes.json());
        }

        const catRes = await fetch(`${API}/categories?mode=${mode}`);
        if (catRes.ok) {
          setCategories(await catRes.json());
        }
      } catch (error) {
        console.error('Resources fetch error:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [mode]);

  const filteredResources = resources.filter(resource => {
    const matchesSearch = resource.title.toLowerCase().includes(search.toLowerCase()) ||
                          resource.description.toLowerCase().includes(search.toLowerCase());
    const matchesCategory = category === 'all' || resource.category === category;
    const matchesType = fileType === 'all' || resource.file_type === fileType;
    return matchesSearch && matchesCategory && matchesType;
  });

  const handleDownload = async (resource) => {
    if (!user) {
      toast.error('Please login to download resources');
      return;
    }

    try {
      const headers = {
        'Content-Type': 'application/json',
        ...(token ? { 'Authorization': `Bearer ${token}` } : {})
      };
      
      const res = await fetch(`${API}/resources/${resource.resource_id}/download`, {
        method: 'POST',
        credentials: 'include',
        headers
      });

      if (res.ok) {
        const data = await res.json();
        toast.success(`Download started! ${data.remaining_free} free downloads remaining`);
        // In a real app, we'd trigger the actual file download here
        window.open(data.file_url, '_blank');
      } else if (res.status === 403) {
        toast.error('Upgrade to premium to continue downloading');
      }
    } catch (error) {
      toast.error('Download failed');
    }
  };

  const fileTypes = [...new Set(resources.map(r => r.file_type))];

  return (
    <div 
      className="min-h-screen pt-20 px-4 pb-8"
      style={{ backgroundColor: theme.background }}
      data-testid="resources-page"
    >
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 
            className="text-3xl font-bold mb-2"
            style={{ fontFamily: theme.headingFont }}
          >
            {mode === 'kids' && 'Fun Worksheets & Activities!'}
            {mode === 'adults' && 'Study Resources'}
            {mode === 'professionals' && 'Professional Resources'}
          </h1>
          <p 
            className="opacity-70"
            style={{ fontFamily: theme.bodyFont }}
          >
            {filteredResources.length} downloadable resources
          </p>
        </div>

        {/* Filters */}
        <div className="flex flex-col sm:flex-row gap-4 mb-8">
          <div className="relative flex-1">
            <Search 
              size={18} 
              className="absolute left-3 top-1/2 -translate-y-1/2 opacity-50"
            />
            <Input
              placeholder="Search resources..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-10"
              style={{ 
                borderRadius: theme.borderRadius,
                backgroundColor: theme.cardBg,
                borderColor: theme.secondary
              }}
              data-testid="search-input"
            />
          </div>
          
          <Select value={category} onValueChange={setCategory}>
            <SelectTrigger 
              className="w-full sm:w-48"
              style={{ 
                borderRadius: theme.borderRadius,
                backgroundColor: theme.cardBg,
                borderColor: theme.secondary
              }}
              data-testid="category-filter"
            >
              <Filter size={16} className="mr-2 opacity-50" />
              <SelectValue placeholder="Category" />
            </SelectTrigger>
            <SelectContent style={{ backgroundColor: theme.cardBg }}>
              <SelectItem value="all">All Categories</SelectItem>
              {categories.map(cat => (
                <SelectItem key={cat.name} value={cat.name}>
                  {cat.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select value={fileType} onValueChange={setFileType}>
            <SelectTrigger 
              className="w-full sm:w-40"
              style={{ 
                borderRadius: theme.borderRadius,
                backgroundColor: theme.cardBg,
                borderColor: theme.secondary
              }}
              data-testid="type-filter"
            >
              <File size={16} className="mr-2 opacity-50" />
              <SelectValue placeholder="File Type" />
            </SelectTrigger>
            <SelectContent style={{ backgroundColor: theme.cardBg }}>
              <SelectItem value="all">All Types</SelectItem>
              {fileTypes.map(type => (
                <SelectItem key={type} value={type}>
                  {type}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Resources Grid */}
        {loading ? (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1,2,3,4,5,6].map(i => (
              <div 
                key={i}
                className="animate-pulse h-64"
                style={{ 
                  backgroundColor: theme.cardBg,
                  borderRadius: theme.borderRadius
                }}
              />
            ))}
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredResources.map(resource => (
              <ResourceCard 
                key={resource.resource_id} 
                resource={resource}
                theme={theme}
                mode={mode}
                isPremiumUser={user?.is_premium}
                onDownload={() => handleDownload(resource)}
                isLoggedIn={!!user}
              />
            ))}
          </div>
        )}

        {!loading && filteredResources.length === 0 && (
          <div className="text-center py-12">
            <Download 
              size={48} 
              className="mx-auto mb-4 opacity-30"
            />
            <p 
              className="text-lg opacity-60"
              style={{ fontFamily: theme.bodyFont }}
            >
              No resources found. Try adjusting your filters.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

function ResourceCard({ resource, theme, mode, isPremiumUser, onDownload, isLoggedIn }) {
  const isLocked = resource.is_premium && !isPremiumUser;

  const getFileIcon = (type) => {
    switch (type.toLowerCase()) {
      case 'pdf':
        return <FileText size={24} color="#EF4444" />;
      case 'xlsx':
      case 'xls':
        return <FileText size={24} color="#22C55E" />;
      default:
        return <File size={24} color={theme.primary} />;
    }
  };

  return (
    <div 
      className="overflow-hidden h-full flex flex-col"
      style={{ 
        backgroundColor: theme.cardBg,
        borderRadius: theme.borderRadius,
        border: `1px solid ${theme.secondary}`
      }}
    >
      <div className="aspect-[4/3] relative overflow-hidden">
        <img 
          src={resource.thumbnail}
          alt={resource.title}
          className="w-full h-full object-cover"
        />
        {resource.is_premium && (
          <div 
            className="absolute top-2 right-2 px-2 py-1 rounded text-xs flex items-center gap-1"
            style={{ 
              backgroundColor: isPremiumUser ? theme.primary : theme.accent,
              color: mode === 'professionals' ? theme.background : '#fff'
            }}
          >
            <Crown size={12} />
            {isPremiumUser ? 'Included' : 'Premium'}
          </div>
        )}
      </div>
      
      <div className="p-4 flex-1 flex flex-col">
        <div className="flex items-center gap-2 mb-2">
          {getFileIcon(resource.file_type)}
          <span 
            className="text-xs px-2 py-0.5 rounded"
            style={{ 
              backgroundColor: theme.secondary,
              color: theme.foreground
            }}
          >
            {resource.file_type}
          </span>
          <span 
            className="text-xs px-2 py-0.5 rounded"
            style={{ backgroundColor: `${theme.primary}20`, color: theme.primary }}
          >
            {resource.category}
          </span>
        </div>
        
        <h3 
          className="font-semibold mb-2"
          style={{ fontFamily: theme.headingFont }}
        >
          {resource.title}
        </h3>
        
        <p 
          className="text-sm opacity-70 line-clamp-2 mb-4 flex-1"
          style={{ fontFamily: theme.bodyFont }}
        >
          {resource.description}
        </p>
        
        <div className="flex items-center justify-between">
          <span className="text-xs opacity-50">
            {resource.download_count} downloads
          </span>
          
          {isLocked ? (
            <Button
              size="sm"
              variant="outline"
              disabled
              style={{ borderRadius: theme.borderRadius }}
              data-testid={`locked-${resource.resource_id}`}
            >
              <Lock size={14} className="mr-1" />
              Premium
            </Button>
          ) : (
            <Button
              size="sm"
              onClick={onDownload}
              disabled={!isLoggedIn}
              style={{ 
                backgroundColor: theme.primary,
                color: mode === 'professionals' ? theme.foreground : '#fff',
                borderRadius: theme.borderRadius
              }}
              data-testid={`download-${resource.resource_id}`}
            >
              <Download size={14} className="mr-1" />
              {isLoggedIn ? 'Download' : 'Login'}
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
