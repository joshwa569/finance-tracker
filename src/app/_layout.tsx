import { Tabs } from 'expo-router';
import { useColorScheme } from 'react-native';

import { AnimatedSplashOverlay } from '@/components/animated-icon';
import { TransactionProvider } from '@/context/TransactionContext';
import { Ionicons } from '@expo/vector-icons';

export default function TabLayout() {
  const colorScheme = useColorScheme();
  const backgroundColor = colorScheme === 'dark' ? '#121212' : '#FFFFFF';
  const textColor = colorScheme === 'dark' ? '#FFFFFF' : '#000000';

  return (
    <TransactionProvider>
      <AnimatedSplashOverlay />
      <Tabs
        screenOptions={{
          tabBarActiveTintColor: '#00D09E',
          tabBarInactiveTintColor: 'gray',
          tabBarStyle: {
            backgroundColor: backgroundColor,
            borderTopWidth: 0,
            elevation: 0,
          },
          headerStyle: {
            backgroundColor: backgroundColor,
            elevation: 0,
            shadowOpacity: 0,
          },
          headerTintColor: textColor,
        }}>
        <Tabs.Screen
          name="index"
          options={{
            title: 'Dashboard',
            tabBarIcon: ({ color }) => <Ionicons name="pie-chart" size={24} color={color} />,
          }}
        />
        <Tabs.Screen
          name="transactions"
          options={{
            title: 'History',
            tabBarIcon: ({ color }) => <Ionicons name="list" size={24} color={color} />,
          }}
        />
        <Tabs.Screen
          name="add"
          options={{
            title: 'Add',
            tabBarIcon: ({ color }) => <Ionicons name="add-circle" size={28} color={color} />,
          }}
        />
        <Tabs.Screen
          name="ai"
          options={{
            title: 'AI Advisor',
            tabBarIcon: ({ color }) => <Ionicons name="sparkles" size={24} color={color} />,
          }}
        />
        <Tabs.Screen
          name="calendar"
          options={{
            title: 'Calendar',
            tabBarIcon: ({ color }) => <Ionicons name="calendar" size={24} color={color} />,
          }}
        />
      </Tabs>
    </TransactionProvider>
  );
}
