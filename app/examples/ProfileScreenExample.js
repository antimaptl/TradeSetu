/**
 * Example: Profile Screen Component
 * This demonstrates how to access user data and logout
 */

import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ScrollView } from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { logoutRequest, selectAuth, getSessionsRequest } from '../store';

const ProfileScreenExample = ({ navigation }) => {
  const dispatch = useDispatch();
  const { user, isLoading, sessions } = useSelector(selectAuth);

  const handleLogout = () => {
    dispatch(logoutRequest());
  };

  const handleViewSessions = () => {
    dispatch(getSessionsRequest());
  };

  React.useEffect(() => {
    // Fetch sessions on mount
    handleViewSessions();
  }, []);

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>Profile</Text>
      
      {user && (
        <View style={styles.card}>
          <Text style={styles.label}>Name:</Text>
          <Text style={styles.value}>{user.name}</Text>
          
          <Text style={styles.label}>Email:</Text>
          <Text style={styles.value}>{user.email}</Text>
          
          <Text style={styles.label}>Role:</Text>
          <Text style={styles.value}>{user.role}</Text>
          
          <Text style={styles.label}>Company ID:</Text>
          <Text style={styles.value}>{user.company_id}</Text>
        </View>
      )}

      <View style={styles.card}>
        <Text style={styles.subtitle}>Active Sessions: {sessions.length}</Text>
        {sessions.map((session, index) => (
          <View key={index} style={styles.sessionItem}>
            <Text style={styles.sessionText}>Device: {session.userAgent}</Text>
            <Text style={styles.sessionText}>IP: {session.ipAddress}</Text>
          </View>
        ))}
      </View>

      <TouchableOpacity 
        style={styles.button} 
        onPress={handleLogout}
        disabled={isLoading}
      >
        <Text style={styles.buttonText}>Logout</Text>
      </TouchableOpacity>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 20,
  },
  subtitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 10,
  },
  card: {
    backgroundColor: '#f9f9f9',
    padding: 15,
    borderRadius: 8,
    marginBottom: 15,
  },
  label: {
    fontSize: 14,
    color: '#666',
    marginTop: 10,
  },
  value: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 5,
  },
  sessionItem: {
    borderTopWidth: 1,
    borderTopColor: '#ddd',
    paddingTop: 10,
    marginTop: 10,
  },
  sessionText: {
    fontSize: 12,
    color: '#666',
  },
  button: {
    backgroundColor: '#E12344',
    padding: 15,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 20,
  },
  buttonText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 16,
  },
});

export default ProfileScreenExample;
