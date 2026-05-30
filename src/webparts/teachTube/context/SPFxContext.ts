import * as React from 'react';

// SPFx context provider for TeachTube (staff facing)
// Wrap the root component with SPFxContext.Provider to make context
// available to any component in the tree via useContext(SPFxContext)

export const SPFxContext = React.createContext<any>(null);