import 'react-native-url-polyfill/auto';
import {createClient} from '@supabase/supabase-js';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Config from 'react-native-config';

// .env 파일에서 SUPABASE_URL, SUPABASE_ANON_KEY 읽기
const SUPABASE_URL = Config.SUPABASE_URL || 'https://your-project.supabase.co';
const SUPABASE_ANON_KEY = Config.SUPABASE_ANON_KEY || 'your-anon-key';

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
  auth: {
    storage: AsyncStorage,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
  realtime: {
    params: {
      eventsPerSecond: 1,
    },
  },
  global: {
    headers: {
      'X-Client-Info': 'salmal-rn',
    },
  },
});

// React Native에서 Realtime 채널 연결 비활성화 (URL protocol 에러 방지)
supabase.realtime.disconnect();
