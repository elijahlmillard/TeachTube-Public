import * as React from 'react';
import { useState } from 'react';
import Layout from './layout/layout';
import { IAdminContentItem } from '../models/IAdminContentItem';

export type AdminPage =
  | 'dashboard'
  | 'uploadContent'
  | 'contentLibrary'
  | 'taxonomyManager'
  | 'reviewQueue'
  | 'analytics';

const App: React.FC = () => {
  const [currentPage, setCurrentPage] = useState<AdminPage>('dashboard');
  const [editItem, setEditItem] = useState<IAdminContentItem | null>(null);

  const handleNavigate = (page: AdminPage, item?: IAdminContentItem) => {
    setCurrentPage(page);
    setEditItem(item || null);
  };

  return (
    <Layout
      currentPage={currentPage}
      onNavigate={handleNavigate}
      editItem={editItem}
    />
  );
};

export default App;