import * as React from 'react';
import { SPFxContext } from '../context/SPFxContext';
import App from './app';

interface ITeachTubeAdminProps {
  context: any;
}

const TeachTubeAdmin: React.FC<ITeachTubeAdminProps> = ({ context }) => {
  return (
    <SPFxContext.Provider value={context}>
      <App />
    </SPFxContext.Provider>
  );
};

export default TeachTubeAdmin;