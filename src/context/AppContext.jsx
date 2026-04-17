import React, { createContext, useContext, useState } from 'react';
import { computeReadinessScore } from '../utils/universityMatcher';

const AppContext = createContext(null);

export const useApp = () => useContext(AppContext);

const defaultProfile = {
  name: '',
  age: 21,
  phone: '',
  city: '',
  currentDegree: '',
  currentCollege: '',
  yearOfStudy: '3rd Year',
  cgpa: '',
  cgpaNum: 7.5,
  field: 'CS',
  country: 'USA',
  budget: 30,
  gre: 315,
  ielts: 0,
  toefl: 0,
  gmat: 0,
  stage: 'researching',
  coApplicantIncome: 800000,
  selectedUniversity: null,
  compareList: [],
  badges: [],
  streak: 3,
  applicationProgress: 45,
  readinessScore: null,
};

export function AppProvider({ children }) {
  const [profile, setProfile] = useState(defaultProfile);
  const [onboardingDone, setOnboardingDone] = useState(false);

  const updateProfile = (updates) => {
    setProfile(prev => {
      const next = { ...prev, ...updates };
      const readiness = computeReadinessScore(next);
      next.readinessScore = readiness;
      return next;
    });
  };

  const completeOnboarding = (answers) => {
    const readiness = computeReadinessScore({ ...defaultProfile, ...answers });
    const badges = ['Explorer'];
    if (readiness.total >= 70) badges.push('High Achiever');
    setProfile(prev => ({ ...prev, ...answers, readinessScore: readiness, badges }));
    setOnboardingDone(true);
  };

  const addToCompare = (university) => {
    setProfile(prev => {
      if (prev.compareList.find(u => u.id === university.id)) return prev;
      if (prev.compareList.length >= 3) return { ...prev, compareList: [...prev.compareList.slice(1), university] };
      return { ...prev, compareList: [...prev.compareList, university] };
    });
  };

  const removeFromCompare = (id) => {
    setProfile(prev => ({ ...prev, compareList: prev.compareList.filter(u => u.id !== id) }));
  };

  return (
    <AppContext.Provider value={{ profile, updateProfile, completeOnboarding, onboardingDone, addToCompare, removeFromCompare }}>
      {children}
    </AppContext.Provider>
  );
}
