import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { NavigationItem } from './NavigationItem';

interface BottomNavigationProps {
  currentPage?: string;
}

export const BottomNavigation: React.FC<BottomNavigationProps> = ({ currentPage }) => {
  const navigate = useNavigate();
  const location = useLocation();

  const getCurrentPage = () => {
    if (currentPage) return currentPage;
    
    switch (location.pathname) {
      case '/discover':
        return 'Discover';
      case '/matches':
        return 'MenMatch';
      case '/requests':
        return 'Requests';
      case '/profile':
        return 'Profile';
      default:
        return 'Discover';
    }
  };

  const handleNavigationClick = (label: string) => {
    switch (label) {
      case 'Discover':
        navigate('/discover');
        break;
      case 'MenMatch':
        navigate('/matches');
        break;
      case 'Requests':
        navigate('/requests');
        break;
      case 'Profile':
        navigate('/profile');
        break;
    }
  };
  const currentPageName = getCurrentPage();

  const navigationItems = [
    {
      icon: "https://api.builder.io/api/v1/image/assets/b57a09435060410cad431fbafaa5da8a/012bf713cedecff8e05fd303088fc7209d9b0f95?placeholderIfAbsent=true",
      label: "Discover",
      isActive: currentPageName === "Discover"
    },
    {
      icon: "https://api.builder.io/api/v1/image/assets/b57a09435060410cad431fbafaa5da8a/7b1421c1878cd81255c9f3eb41fba06650c40bf1?placeholderIfAbsent=true",
      label: "MenMatch",
      isActive: currentPageName === "MenMatch"
    },
    {
      icon: "https://api.builder.io/api/v1/image/assets/b57a09435060410cad431fbafaa5da8a/0b21e545d10941aee9fae73b9e7e371a0545502b?placeholderIfAbsent=true",
      label: "Requests",
      isActive: currentPageName === "Requests"
    },
    {
      icon: "https://api.builder.io/api/v1/image/assets/b57a09435060410cad431fbafaa5da8a/f5d01aee6683c4042f3972bc40041815feeb29bc?placeholderIfAbsent=true",
      label: "Profile",
      isActive: currentPageName === "Profile"
    }
  ];

  return (
    <nav 
      className="bg-[rgba(247,250,252,1)] flex w-full gap-2 pt-2 pb-3 px-4 border-[rgba(232,237,245,1)] border-t"
      aria-label="Main navigation"
    >
      {navigationItems.map((item, index) => (
        <NavigationItem
          key={index}
          icon={item.icon}
          label={item.label}
          isActive={item.isActive}
          onClick={() => handleNavigationClick(item.label)}
        />
      ))}
    </nav>
  );
};
