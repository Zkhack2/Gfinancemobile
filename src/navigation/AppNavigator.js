import React from 'react';
import { Text } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createStackNavigator } from '@react-navigation/stack';
import { theme } from '../theme';
import { LayoutDashboard, ReceiptText, WalletCards, User, PieChart, Target } from 'lucide-react-native';

// Écrans
import DashboardScreen from '../screens/DashboardScreen';
import TransactionsScreen from '../screens/TransactionsScreen';
import DettesScreen from '../screens/DettesScreen';
import ProfileScreen from '../screens/ProfileScreen';
import ReportsScreen from '../screens/ReportsScreen';
import BudgetsScreen from '../screens/BudgetsScreen';

const Tab = createBottomTabNavigator();
const Stack = createStackNavigator();

const TabNavigator = () => {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarStyle: {
          backgroundColor: theme.colors.surface,
          borderTopWidth: 0,
          elevation: 10,
          height: 65,
          paddingBottom: 10,
          paddingTop: 10,
        },
        tabBarActiveTintColor: theme.colors.primary,
        tabBarInactiveTintColor: theme.colors.textMuted,
        // Rendu personnalisé du label pour contourner le bug fonts.medium sur Web
        tabBarLabel: ({ focused, color }) => (
          <Text style={{ color, fontSize: 12, fontWeight: focused ? '600' : '400' }}>
            {route.name === 'Dashboard' ? 'Accueil' : 
             route.name === 'Reports' ? 'Rapports' : 
             route.name === 'Profile' ? 'Profil' : 
             route.name}
          </Text>
        ),
        tabBarIcon: ({ color, size }) => {
          if (route.name === 'Dashboard') return <LayoutDashboard size={size} color={color} />;
          if (route.name === 'Transactions') return <ReceiptText size={size} color={color} />;
          if (route.name === 'Dettes') return <WalletCards size={size} color={color} />;
          if (route.name === 'Reports') return <PieChart size={size} color={color} />;
          if (route.name === 'Budgets') return <Target size={size} color={color} />;
          if (route.name === 'Profile') return <User size={size} color={color} />;
        },
      })}
    >
      <Tab.Screen name="Dashboard" component={DashboardScreen} options={{ title: 'Accueil' }} />
      <Tab.Screen name="Transactions" component={TransactionsScreen} options={{ title: 'Transactions' }} />
      <Tab.Screen name="Dettes" component={DettesScreen} options={{ title: 'Dettes' }} />
      <Tab.Screen name="Reports" component={ReportsScreen} options={{ title: 'Rapports' }} />
      <Tab.Screen name="Budgets" component={BudgetsScreen} options={{ title: 'Budgets' }} />
      <Tab.Screen name="Profile" component={ProfileScreen} options={{ title: 'Profil' }} />
    </Tab.Navigator>
  );
};

export default function AppNavigator() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="Main" component={TabNavigator} />
    </Stack.Navigator>
  );
}
