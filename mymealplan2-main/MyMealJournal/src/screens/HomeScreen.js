import React, { useEffect, useState } from 'react';
import { View, Text, FlatList, TouchableOpacity, ScrollView, ActivityIndicator, Alert, Image, StyleSheet } from 'react-native';
import { collection, query, where, onSnapshot, orderBy, doc, deleteDoc } from 'firebase/firestore';
import { db, auth } from '../config/firebase';
import AsyncStorage from '@react-native-async-storage/async-storage'; 

export default function HomeScreen({ setCurrentScreen, setSelectedMeal, selectedMealType, setSelectedMealType }) {
  const [meals, setMeals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState(null);
  const [userData, setUserData] = useState(null);
  const [menuVisible, setMenuVisible] = useState(false);
  const [activeTab, setActiveTab] = useState('MealPlan');

  const cardColors = {
    Breakfast: '#006a4d',
    Lunch: '#D05C47',
    Snacks: '#F5A623',
    Dinner: '#7B61FF'
  };

  useEffect(() => {
    const unsubscribeAuth = auth.onAuthStateChanged(u => {
      if (u) setUser(u);
      else {
        setUser(null);
        setMeals([]);
        setUserData(null);
        setLoading(false);
      }
    });
    return () => unsubscribeAuth();
  }, []);

  useEffect(() => {
    if (!user) return;

    const userDocRef = doc(db, 'users', user.uid);
    const unsubscribeUser = onSnapshot(userDocRef, docSnap => {
      if (docSnap.exists()) setUserData(docSnap.data());
      setLoading(false);
    }, err => {
      console.log(err);
      Alert.alert('Error', err.message);
      setLoading(false);
    });

    const q = query(
      collection(db, 'meals'),
      where('userId', '==', user.uid),
      orderBy('createdAt', 'desc')
    );

    const unsubscribeMeals = onSnapshot(q, snapshot => {
      const list = snapshot.docs.map(doc => ({ 
          // FIX: Ensure the ID is a clean, trimmed string
          id: String(doc.id).trim(), 
          ...doc.data() 
      }));
      setMeals(list);
    }, error => {
      console.log(error);
      Alert.alert('Error', error.message);
    });

    return () => {
      unsubscribeUser();
      unsubscribeMeals();
    };
  }, [user]);

  const handleLogout = async () => {
    try {
      await auth.signOut();
      setCurrentScreen('Login');
      setMenuVisible(false);
    } catch (err) {
      Alert.alert('Error', err.message);
    }
  };

  // Enhanced Delete Logic with Promise Chains
  const handleDeleteMeal = (mealId, mealName) => {
    Alert.alert(
      "Delete Meal",
      `Are you sure you want to delete "${mealName}"?`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: () => {
            console.log("--- START DELETE ATTEMPT ---");
            console.log("Target Meal ID (Cleaned):", mealId); 
            
            const mealDocRef = doc(db, 'meals', mealId);
            
            if (!user || !user.uid) {
                console.error("Authentication Error: User not logged in.");
                Alert.alert('Error', 'You must be logged in to delete meals.');
                return;
            }
            console.log("Authenticated User ID:", user.uid);
            console.log("Attempting to call deleteDoc...");

            deleteDoc(mealDocRef)
              .then(() => {
                console.log("SUCCESS: deleteDoc finished successfully."); 
                Alert.alert('Success', `${mealName} deleted successfully!`);
              })
              .catch(err => {
                console.error("🔥 FATAL FIREBASE DELETE ERROR:", err.code || 'UNKNOWN', err.message || JSON.stringify(err)); 
                Alert.alert('Error', `Failed to delete meal: ${err.message || 'Check console for UNKNOWN ERROR'}`);
              })
              .finally(() => {
                console.log("--- END DELETE ATTEMPT ---");
              });
          }
        }
      ]
    );
  };

  if (loading || !userData) {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="large" color="#000" />
      </View>
    );
  }

  const renderTabContent = () => {
    
    // MealPlan Tab shows ONLY TODAY'S MEALS (Daily Reset)
    if (activeTab === 'MealPlan') {
      const mealTypes = ['Breakfast', 'Lunch', 'Snacks', 'Dinner'];
      
      const startOfToday = new Date();
      startOfToday.setHours(0, 0, 0, 0);

      const todayMeals = meals.filter(m => {
          if (!m.createdAt || !m.createdAt.toDate) return false;
          return m.createdAt.toDate() >= startOfToday;
      });
      
      return (
        <ScrollView contentContainerStyle={{ paddingBottom: 100 }}>
          {mealTypes.map(type => {
            // Use the filtered todayMeals
            const mealsOfType = todayMeals.filter(m => m.mealType === type);
            return (
              <View key={type} style={[styles.mealTypeCard, { backgroundColor: cardColors[type] }]}>
                <Text style={[styles.mealTypeTitle, { color: '#fff' }]}>{type}</Text>

                {mealsOfType.length === 0 && <Text style={styles.noMealsTextWhite}>No meals yet.</Text>}

                {mealsOfType.map(m => (
                  <View key={m.id} style={styles.mealCardContainer}>
                    <TouchableOpacity
                      style={styles.mealInfoWrapper}
                      onPress={() => {
                        setSelectedMeal(m);
                        setCurrentScreen('EditMeal');
                      }}
                    >
                      <Text style={styles.mealNameWhite}>{m.mealName}</Text>
                      <Text style={styles.mealCaloriesWhite}>{m.calories} cal</Text>
                    </TouchableOpacity>
                    
                    <TouchableOpacity
                        style={styles.deleteButton}
                        onPress={() => handleDeleteMeal(m.id, m.mealName)}
                    >
                        <Text style={styles.deleteText}>🗑️</Text>
                    </TouchableOpacity>
                  </View>
                ))}

                <TouchableOpacity
                  style={[styles.addMealButton, { backgroundColor: '#fff' }]}
                  onPress={() => {
                    if (!user.emailVerified) {
                      Alert.alert(
                        'Email Not Verified',
                        'Please verify your email before adding meals.',
                        [
                          { text: 'Send Verification Email', onPress: async () => {
                              try {
                                await user.sendEmailVerification();
                                Alert.alert('Email Sent', 'Check your inbox for the verification email.');
                              } catch (err) {
                                Alert.alert('Error', err.message);
                              }
                            }
                          },
                          { text: 'Cancel', style: 'cancel' }
                        ]
                      );
                      return;
                    }
                    setSelectedMealType(type);
                    setCurrentScreen('AddMeal');
                  }}
                >
                  <Text style={[styles.addMealText, { color: cardColors[type] }]}>Add Meal to {type}</Text>
                </TouchableOpacity>
              </View>
            );
          })}
        </ScrollView>
      );
    }

    // Progress Tab shows WEEKLY AVERAGE and HISTORICAL TOP 3
    if (activeTab === 'Progress') {
      // Top 3 meals remains HISTORICAL (never resets)
      const topMeals = [...meals].sort((a, b) => b.calories - a.calories).slice(0, 3);
      
      // Filter meals for the last 7 days for weekly calculation (Weekly Reset)
      const sevenDaysAgo = new Date();
      sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7); 

      const recentMeals = meals.filter(m => {
          if (!m.createdAt || !m.createdAt.toDate) return false;
          return m.createdAt.toDate() >= sevenDaysAgo;
      });

      const weekDays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
      const weeklyTotals = weekDays.map((day, index) => {
          // Use recentMeals for totals
          const dayMeals = recentMeals.filter(m => {
              if (!m.createdAt || !m.createdAt.toDate) return false;
              const d = m.createdAt.toDate();
              return d.getDay() === index; // 0=Sunday, 6=Saturday
          });
          return dayMeals.reduce((sum, m) => sum + (m.calories || 0), 0);
      });
      
      const weeklyAverage = weeklyTotals.reduce((a, b) => a + b, 0) / 7 || 0;

      return (
        <ScrollView contentContainerStyle={{ paddingBottom: 100 }}>
          <Text style={styles.subtitle}>Top 3 Highest Calorie Meals</Text>
          {topMeals.length === 0 && <Text>No meals added yet.</Text>}

          {topMeals.map((m, i) => {
            const barWidth = Math.min((m.calories / 1000) * 100, 100);
            return (
              <View key={m.id} style={[styles.progressMealCard, { backgroundColor: cardColors[m.mealType], shadowColor: '#000', shadowOpacity: 0.2, shadowOffset: { width: 0, height: 2 }, shadowRadius: 5 }]}>
                <Text style={styles.progressMealName}>{i + 1}. {m.mealName}</Text>
                <Text style={styles.progressMealCalories}>{m.calories} cal</Text>
                <View style={{ marginTop: 6, height: 6, backgroundColor: 'rgba(255,255,255,0.5)', borderRadius: 3 }}>
                  <View style={{ width: `${barWidth}%`, height: 6, backgroundColor: '#fff', borderRadius: 3 }} />
                </View>
              </View>
            )
          })}

          <Text style={[styles.subtitle, { marginTop: 20 }]}>Weekly Calorie Average: {Math.round(weeklyAverage)}</Text>
          <View style={{ marginTop: 10 }}>
            {weekDays.map((day, i) => {
              const dayCal = weeklyTotals[i];
              const barMax = 700;
              const barPercent = Math.min((dayCal / barMax) * 100, 100);
              const barColor = dayCal < 500 ? '#33cc99' : dayCal < 800 ? '#FFD580' : '#D05C47';
              return (
                <View key={day} style={{ marginBottom: 12 }}>
                  <Text style={{ marginBottom: 4 }}>{day}: {dayCal} cal</Text>
                  <View style={{ height: 14, width: '100%', backgroundColor: '#eee', borderRadius: 7 }}>
                    <View style={{ height: 14, width: `${barPercent}%`, backgroundColor: barColor, borderRadius: 7 }} />
                  </View>
                </View>
              );
            })}
          </View>
        </ScrollView>
      );
    }

    // Today's Tab remains DAILY TOTALS
    if (activeTab === 'Today') {
      const startOfToday = new Date();
      startOfToday.setHours(0, 0, 0, 0);

      const todayMeals = meals.filter(m => {
        if (!m.createdAt || !m.createdAt.toDate) return false;
        return m.createdAt.toDate() >= startOfToday; 
      });
      
      const totalCalories = todayMeals.reduce((sum, m) => sum + (m.calories || 0), 0);
      const rawCaloriesLeft = (userData?.dailyCalories || 0) - totalCalories;
      const caloriesLeft = rawCaloriesLeft < 0 ? 0 : rawCaloriesLeft;
      const mealTypes = ['Breakfast', 'Lunch', 'Snacks', 'Dinner'];

      const groupedTotals = mealTypes.map(type => {
        const items = todayMeals.filter(m => m.mealType === type);
        const total = items.reduce((sum, m) => sum + (m.calories || 0), 0);
        return { type, total };
      });

      return (
        <View style={{ flex: 1, padding: 15 }}>
          <Text style={{ fontSize: 26, fontWeight: 'bold' }}>Calories Left: {caloriesLeft}</Text>

          {rawCaloriesLeft < 0 && <Text style={{ color: 'red', fontSize: 16, marginTop: 5 }}>You have consumed too many calories today.</Text>}

          <Text style={{ fontSize: 18, marginTop: 10, marginBottom: 15 }}>Consumed: {totalCalories}</Text>

          {groupedTotals.map(item => (
            <View key={item.type} style={styles.todayMealCard}>
              <Text style={{ fontSize: 18, fontWeight: '600' }}>{item.type}</Text>
              <Text style={{ fontSize: 16, marginTop: 5 }}>Total: {item.total} calories</Text>
            </View>
          ))}
        </View>
      );
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Hello, {userData.nickname}</Text>
        <TouchableOpacity onPress={() => setMenuVisible(!menuVisible)} style={styles.profileIcon}>
          {userData?.profilePic ? (
            <Image source={{ uri: userData.profilePic }} style={styles.profilePicSmall} />
          ) : (
            <Text style={{ fontSize: 28 }}>👤</Text>
          )}
        </TouchableOpacity>
      </View>

      {menuVisible && (
        <View style={styles.dropdownMenu}>
          <TouchableOpacity onPress={() => { setMenuVisible(false); setCurrentScreen('Profile'); }} style={{ paddingVertical: 5 }}>
            <Text style={{ fontSize: 16 }}>Profile</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={handleLogout} style={{ paddingVertical: 5 }}>
            <Text style={{ fontSize: 16, color: '#ff3b30' }}>Logout</Text>
          </TouchableOpacity>
        </View>
      )}
      
      <View style={{ flex: 1 }}>{renderTabContent()}</View>

      <View style={styles.bottomNav}>
        {['Today', 'Progress', 'MealPlan'].map(tab => (
          <TouchableOpacity
            key={tab}
            style={[styles.navItem, activeTab === tab && styles.activeNavItem]}
            onPress={() => setActiveTab(tab)}
          >
            <Text style={[styles.navText, activeTab === tab && styles.activeNavText]}>
              {tab === 'MealPlan' ? 'Meal Plan' : tab}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, backgroundColor: '#fff' },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
  title: { fontSize: 18, fontWeight: 'bold', flexShrink: 1 },
  profileIcon: { padding: 10 },
  profilePicSmall: { width: 36, height: 36, borderRadius: 18 },
  dropdownMenu: { position: 'absolute', top: 60, right: 20, backgroundColor: '#fff', borderRadius: 8, padding: 10, elevation: 5, shadowColor: '#000', shadowOpacity: 0.2, shadowOffset: { width: 0, height: 2 }, shadowRadius: 5, zIndex: 999 },
  subtitle: { fontSize: 18, marginBottom: 10 },
  mealTypeCard: { marginBottom: 20, padding: 15, borderRadius: 12 },
  mealTypeTitle: { fontSize: 18, fontWeight: 'bold', marginBottom: 10 },
  
  mealCardContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 12,
    marginBottom: 10,
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderRadius: 12,
  },
  mealInfoWrapper: {
    flex: 1,
  },
  deleteButton: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    marginLeft: 10,
  },
  deleteText: {
    fontSize: 20,
    color: '#fff',
  },
  mealCardWhite: { 
    padding: 0, 
    marginBottom: 0, 
    backgroundColor: 'transparent',
    borderRadius: 0,
  },
  mealNameWhite: { fontSize: 18, fontWeight: '600', color: '#fff' },
  mealCaloriesWhite: { fontSize: 16, color: '#f0f0f0' },
  noMealsTextWhite: { fontSize: 16, color: '#f0f0f0' },
  
  addMealButton: { padding: 12, borderRadius: 10, marginTop: 10, alignItems: 'center' },
  addMealText: { fontSize: 16, fontWeight: 'bold' },
  todayMealCard: { padding: 15, marginBottom: 15, backgroundColor: '#f2f2f2', borderRadius: 12, borderWidth: 1, borderColor: '#ddd' },
  bottomNav: { flexDirection: 'row', justifyContent: 'space-around', paddingVertical: 10, borderTopWidth: 1, borderColor: '#ccc', backgroundColor: '#fafafa' },
  navItem: { padding: 10 },
  navText: { fontSize: 16, color: '#333' },
  activeNavItem: { borderBottomWidth: 2, borderBottomColor: '#006a4d' },
  activeNavText: { color: '#006a4d', fontWeight: 'bold' },
  progressMealCard: { padding: 15, marginBottom: 15, borderRadius: 12, borderWidth: 1, borderColor: '#ddd' },
  progressMealName: { fontWeight: 'bold', fontSize: 16, color: '#fff' },
  progressMealCalories: { fontSize: 14, color: '#fff', marginTop: 2 },
});