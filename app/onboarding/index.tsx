import { Redirect } from 'expo-router';
import React from 'react';

export default function OnboardingIndex(): React.ReactElement {
  return <Redirect href="/onboarding/breath" />;
}
