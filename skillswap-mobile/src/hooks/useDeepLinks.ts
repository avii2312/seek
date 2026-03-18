import { useEffect, useCallback } from 'react';
import { router, usePathname } from 'expo-router';
import * as Linking from 'expo-linking';

/**
 * Deep link types supported by the Seekho app
 */
export type DeepLinkType = 
  | { type: 'chat'; id: string }
  | { type: 'profile'; id: string }
  | { type: 'session'; id: string }
  | { type: 'matches' }
  | { type: 'discover' }
  | { type: 'notifications' }
  | { type: 'rewards' }
  | { type: 'unknown'; path: string };

/**
 * Parse a deep link URL into a DeepLinkType
 */
export function parseDeepLink(url: string): DeepLinkType {
  // Remove the scheme prefix
  const path = url.replace(/^seekho:\/\//, '').replace(/^\//, '');
  
  // Parse the path
  const segments = path.split('/');
  
  if (segments[0] === 'chat' && segments[1]) {
    return { type: 'chat', id: segments[1] };
  }
  
  if (segments[0] === 'profile' && segments[1]) {
    return { type: 'profile', id: segments[1] };
  }
  
  if (segments[0] === 'session' && segments[1]) {
    return { type: 'session', id: segments[1] };
  }
  
  if (segments[0] === 'matches') {
    return { type: 'matches' };
  }
  
  if (segments[0] === 'discover') {
    return { type: 'discover' };
  }
  
  if (segments[0] === 'notifications') {
    return { type: 'notifications' };
  }
  
  if (segments[0] === 'rewards') {
    return { type: 'rewards' };
  }
  
  return { type: 'unknown', path };
}

/**
 * Navigate based on deep link type
 */
export function navigateByDeepLink(link: DeepLinkType): void {
  switch (link.type) {
    case 'chat':
      router.push({
        pathname: '/(tabs)/chat/[id]',
        params: { id: link.id }
      });
      break;
      
    case 'profile':
      router.push({
        pathname: '/(tabs)/profile',
        params: { userId: link.id }
      });
      break;
      
    case 'session':
      router.push({
        pathname: '/(tabs)/sessions',
        params: { sessionId: link.id }
      });
      break;
      
    case 'matches':
      router.push('/(tabs)/matches');
      break;
      
    case 'discover':
      router.push('/(tabs)/discover');
      break;
      
    case 'notifications':
      router.push('/(tabs)/notifications');
      break;
      
    case 'rewards':
      router.push('/(tabs)/rewards');
      break;
      
    case 'unknown':
    default:
      console.log('Unknown deep link:', link.path);
      break;
  }
}

/**
 * Custom hook to handle deep links in the app
 */
export function useDeepLinks() {
  const pathname = usePathname();

  // Handle initial URL when app is launched via deep link
  const handleInitialUrl = useCallback(async () => {
    const initialUrl = await Linking.getInitialURL();
    if (initialUrl) {
      const link = parseDeepLink(initialUrl);
      navigateByDeepLink(link);
    }
  }, []);

  // Listen for deep links while app is running
  useEffect(() => {
    handleInitialUrl();

    const subscription = Linking.addEventListener('url', (event) => {
      const link = parseDeepLink(event.url);
      navigateByDeepLink(link);
    });

    return () => subscription.remove();
  }, [handleInitialUrl]);

  // Function to open external URLs
  const openExternalUrl = useCallback(async (url: string) => {
    const supported = await Linking.canOpenURL(url);
    if (supported) {
      await Linking.openURL(url);
    } else {
      console.log('Cannot open URL:', url);
    }
  }, []);

  return {
    openExternalUrl,
    currentPath: pathname,
  };
}

/**
 * Create a deep link URL for the given type and parameters
 */
export function createDeepLink(type: DeepLinkType): string {
  switch (type.type) {
    case 'chat':
      return `seekho://chat/${type.id}`;
    case 'profile':
      return `seekho://profile/${type.id}`;
    case 'session':
      return `seekho://session/${type.id}`;
    case 'matches':
      return 'seekho://matches';
    case 'discover':
      return 'seekho://discover';
    case 'notifications':
      return 'seekho://notifications';
    case 'rewards':
      return 'seekho://rewards';
    default:
      return 'seekho://';
  }
}

export default useDeepLinks;
