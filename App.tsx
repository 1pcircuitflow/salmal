/**
 * 살말(Salmal) - 중고 거래 분석 앱
 * 당근마켓에서 제품을 공유하면 AI가 "살 만한지" 분석해주는 앱
 */

import React from 'react';
import {StatusBar, ActivityIndicator, View} from 'react-native';
import {SafeAreaProvider} from 'react-native-safe-area-context';
import {QueryClient, QueryClientProvider} from '@tanstack/react-query';
import {GestureHandlerRootView} from 'react-native-gesture-handler';
import {RootNavigator} from './src/navigation/RootNavigator';
import {useAuth} from './src/hooks/useAuth';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 5, // 5 minutes
      retry: 2,
    },
  },
});

function App() {
  const {isReady} = useAuth();

  return (
    <GestureHandlerRootView style={{flex: 1}}>
      <SafeAreaProvider>
        <QueryClientProvider client={queryClient}>
          <StatusBar barStyle="dark-content" backgroundColor="#FAFAFA" />
          {isReady ? (
            <RootNavigator />
          ) : (
            <View style={{flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#FAFAFA'}}>
              <ActivityIndicator size="large" color="#4A90D9" />
            </View>
          )}
        </QueryClientProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

export default App;
