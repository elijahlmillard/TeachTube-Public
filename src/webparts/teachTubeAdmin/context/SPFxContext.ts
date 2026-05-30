import * as React from 'react';

// SPFx context provider for TeachTube Admin Portal
// Wrap the root component with SPFxContext.Provider to make context
// available to any component in the tree via useContext(SPFxContext)
// This eliminates prop drilling through layout → pages → services

export const SPFxContext = React.createContext<any>(null);