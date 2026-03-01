import React from 'react';
import {NavigationContainer} from '@react-navigation/native';
import {createNativeStackNavigator} from '@react-navigation/native-stack';
import {createBottomTabNavigator} from '@react-navigation/bottom-tabs';
import {Text} from 'react-native';
import {colors} from '../theme/colors';
import {HomeScreen} from '../screens/HomeScreen';
import {AnalysisFlowScreen} from '../screens/AnalysisFlowScreen';
import {CollectionDetailScreen} from '../screens/CollectionDetailScreen';
import {AnalysisResultScreen} from '../screens/AnalysisResultScreen';
import {SettingsScreen} from '../screens/SettingsScreen';

// ─── Type definitions ───────────────────────────────────
export type RootStackParamList = {
  MainTabs: undefined;
  AnalysisFlow: {url: string; platform: string};
  CollectionDetail: {collectionId: string};
  AnalysisResult: {productId: string};
};

export type MainTabParamList = {
  Home: undefined;
  Settings: undefined;
};

const Stack = createNativeStackNavigator<RootStackParamList>();
const Tab = createBottomTabNavigator<MainTabParamList>();

// ─── Tab Navigator ──────────────────────────────────────
function MainTabs() {
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          backgroundColor: colors.surface,
          borderTopColor: colors.borderLight,
          borderTopWidth: 1,
        },
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textMuted,
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: '600',
        },
      }}>
      <Tab.Screen
        name="Home"
        component={HomeScreen}
        options={{
          tabBarLabel: '홈',
          tabBarIcon: ({color}) => (
            <Text style={{fontSize: 20, color}}>🏠</Text>
          ),
        }}
      />
      <Tab.Screen
        name="Settings"
        component={SettingsScreen}
        options={{
          tabBarLabel: '설정',
          tabBarIcon: ({color}) => (
            <Text style={{fontSize: 20, color}}>⚙️</Text>
          ),
        }}
      />
    </Tab.Navigator>
  );
}

// ─── Root Stack Navigator ───────────────────────────────
export function RootNavigator() {
  return (
    <NavigationContainer>
      <Stack.Navigator
        screenOptions={{
          headerShown: false,
          animation: 'slide_from_right',
        }}>
        <Stack.Screen name="MainTabs" component={MainTabs} />
        <Stack.Screen
          name="AnalysisFlow"
          component={AnalysisFlowScreen}
          options={{
            animation: 'slide_from_bottom',
            gestureEnabled: false,
          }}
        />
        <Stack.Screen
          name="CollectionDetail"
          component={CollectionDetailScreen}
        />
        <Stack.Screen
          name="AnalysisResult"
          component={AnalysisResultScreen}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
