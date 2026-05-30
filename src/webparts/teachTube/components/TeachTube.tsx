import * as React from 'react';
import { useState } from 'react';
import { FluentProvider, webLightTheme } from '@fluentui/react-components';
import type { ITeachTubeProps } from './ITeachTubeProps';
import Layout from './layout/layout';
import HomePage from './pages/homePage';
import TopicPage from './pages/topicPage';
import HelpPage from './pages/helpPage';
import styles from './TeachTube.module.scss';
import { SPFxContext } from '../context/SPFxContext';

export type PageView = 'home' | 'topic' | 'page';

const TeachTube: React.FC<ITeachTubeProps> = ({ userDisplayName, context }) => {

  const [currentView, setCurrentView] = useState<PageView>('home');
  const [selectedTopic, setSelectedTopic] = useState<string>('');
  const [selectedPage, setSelectedPage] = useState<string>('');
  const [searchQuery, setSearchQuery] = useState<string>('');

  const handleTopicSelect = (topic: string) => {
    setSelectedTopic(topic);
    setCurrentView('topic');
  };

  const handlePageSelect = (page: string) => {
    setSelectedPage(page);
    setCurrentView('page');
  };

  const handleHomeNav = () => {
    setCurrentView('home');
    setSelectedTopic('');
    setSelectedPage('');
    setSearchQuery('');
  };

  const handleBackToTopic = () => {
    setCurrentView('topic');
    setSelectedPage('');
  };

  return (
    <SPFxContext.Provider value={context}>
      <FluentProvider theme={webLightTheme}>
        <div className={styles.root}>
          <Layout
            onHomeNav={handleHomeNav}
            onPageSelect={handlePageSelect}
            onBackToTopic={handleBackToTopic}
            currentView={currentView}
            selectedTopic={selectedTopic}
          >
            {currentView === 'home' && (
              <HomePage
                searchQuery={searchQuery}
                onSearchChange={setSearchQuery}
                onTopicSelect={handleTopicSelect}
                onPageSelect={handlePageSelect}
                userDisplayName={userDisplayName}
              />
            )}
            {currentView === 'topic' && (
              <TopicPage
                topic={selectedTopic}
                onBack={handleHomeNav}
                onPageSelect={handlePageSelect}
              />
            )}
            {currentView === 'page' && (
              <HelpPage
                page={selectedPage}
                topic={selectedTopic}
                onBack={handleBackToTopic}
                onPageSelect={handlePageSelect}
                onSearchChange={setSearchQuery}
                searchQuery={searchQuery}
              />
            )}
          </Layout>
        </div>
      </FluentProvider>
    </SPFxContext.Provider>
  );
};

export default TeachTube;