import {useState, useEffect} from 'react';
import {supabase} from '../lib/supabase';

export function useAuth() {
  const [isReady, setIsReady] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function ensureAuth() {
      try {
        const {data: {session}} = await supabase.auth.getSession();
        console.log('[useAuth] existing session:', session ? 'yes' : 'no');

        if (session) {
          if (!cancelled) setIsReady(true);
          return;
        }

        console.log('[useAuth] signing in anonymously...');
        const {data, error: signInError} = await supabase.auth.signInAnonymously();
        console.log('[useAuth] signIn result:', signInError ? signInError.message : 'success');
        if (signInError) throw signInError;

        // 세션이 제대로 설정되었는지 확인
        const {data: {session: newSession}} = await supabase.auth.getSession();
        console.log('[useAuth] session after signIn:', newSession ? 'yes' : 'no');

        if (!cancelled) setIsReady(true);
      } catch (err: any) {
        console.error('[useAuth] error:', err.message);
        if (!cancelled) {
          setError(err.message || '인증에 실패했습니다');
          setIsReady(true);
        }
      }
    }

    ensureAuth();
    return () => { cancelled = true; };
  }, []);

  return {isReady, error};
}
