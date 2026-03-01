import {useEffect, useCallback} from 'react';
import {AppState, AppStateStatus} from 'react-native';
import ShareMenu from 'react-native-share-menu';
import {parseSharedContent, SharedContent} from '../lib/share-intent';

type ShareHandler = (content: SharedContent) => void;

export function useShareReceiver(onShare: ShareHandler) {
  const handleShare = useCallback(
    (item: any) => {
      if (!item) return;

      // react-native-share-menu gives us { mimeType, data }
      const text = typeof item === 'string' ? item : item?.data;
      if (!text || typeof text !== 'string') return;

      const parsed = parseSharedContent(text);
      if (parsed) {
        onShare(parsed);
      }
    },
    [onShare],
  );

  useEffect(() => {
    // Check for initial share (app opened via share)
    ShareMenu.getInitialShare(handleShare);
  }, [handleShare]);

  useEffect(() => {
    // Listen for shares while app is running
    const listener = ShareMenu.addNewShareListener(handleShare);
    return () => {
      listener.remove();
    };
  }, [handleShare]);

  useEffect(() => {
    // Re-check on app becoming active (for edge cases)
    const subscription = AppState.addEventListener(
      'change',
      (state: AppStateStatus) => {
        if (state === 'active') {
          ShareMenu.getInitialShare(handleShare);
        }
      },
    );

    return () => subscription.remove();
  }, [handleShare]);
}
