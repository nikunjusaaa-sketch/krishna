import { Tabs } from 'expo-router';
import React from 'react';

import { Cosmos } from '../../components/Cosmos';
import { TabBar } from '../../components/TabBar';

/**
 * Tab group. Cosmos sits behind the tabs; each tab screen renders its own
 * content on top. The custom <TabBar> renders Home · Chat · Call(hero) ·
 * Gallery · Memory; Call is a raised glowing button that opens /voice.
 */
export default function TabsLayout(): React.ReactElement {
  return (
    <Cosmos>
      <Tabs
        screenOptions={{
          headerShown: false,
        }}
        sceneContainerStyle={{ backgroundColor: 'transparent' }}
        tabBar={(props) => <TabBar {...props} />}
      >
        <Tabs.Screen name="index" options={{ title: 'Home' }} />
        <Tabs.Screen name="chat" options={{ title: 'Chat' }} />
        {/* "call" is a virtual hero slot rendered by TabBar; it dispatches to
            the /voice modal. We register a stub route so expo-router has a
            consistent registry of names; TabBar intercepts press. */}
        <Tabs.Screen
          name="call"
          options={{
            title: 'Call',
            // Accessible only via the hero; never rendered as a screen.
          }}
        />
        <Tabs.Screen name="gallery" options={{ title: 'Gallery' }} />
        <Tabs.Screen name="memory" options={{ title: 'Memory' }} />
      </Tabs>
    </Cosmos>
  );
}
