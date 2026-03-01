declare module 'react-native-config' {
  export interface NativeConfig {
    SUPABASE_URL?: string;
    SUPABASE_ANON_KEY?: string;
    AI_API_KEY?: string;
  }

  const Config: NativeConfig;
  export default Config;
}

declare module 'react-native-share-menu' {
  interface ShareMenuItem {
    mimeType: string;
    data: string;
  }

  type ShareCallback = (item: ShareMenuItem | null) => void;

  const ShareMenu: {
    getInitialShare: (callback: ShareCallback) => void;
    addNewShareListener: (callback: ShareCallback) => { remove: () => void };
  };

  export default ShareMenu;
}

declare module 'react-native-linear-gradient' {
  import { Component } from 'react';
  import { ViewProps } from 'react-native';

  interface LinearGradientProps extends ViewProps {
    colors: string[];
    start?: { x: number; y: number };
    end?: { x: number; y: number };
    locations?: number[];
  }

  export default class LinearGradient extends Component<LinearGradientProps> {}
}
