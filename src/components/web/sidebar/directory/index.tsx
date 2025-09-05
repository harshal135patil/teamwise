import { useState } from 'react'
import { TabContent, TabPane } from 'reactstrap'
import { useDirectoryData } from '../../../../utils/hooks/useDirectoryData'
import RecentChatsTab from './RecentChatTabs'
import MembersTab from './MembersChat'
import ChannelsTab from './ChannelsTab'
import DirectoryTabs from './DirectoryTabs'

const Directory = () => {
  const [activeTab, setActiveTab] = useState('1')

  // Constants
  const MEMBERS_LIMIT = 4
  const CHANNELS_LIMIT = 4

  const tabItems = [
    { id: '1', label: 'Recent' },
    { id: '2', label: 'Members' },
    { id: '3', label: 'Channels' },
  ]

  const {
    searchTerm,
    setSearchTerm,
    viewMore,
    setViewMore,
    channelSearchTerm,
    setChannelSearchTerm,
    setViewMoreChannels,
    viewMoreChannels,
    isLoadingMembers,

    // Data
    recentDMs,
    recentChannels,
    allMembers,
    filteredMembers,
    allChannels,
    filteredChannels,

    // Actions
    toggleViewMore,
    toggleViewMoreChannels,
    handleChatSelect,
  } = useDirectoryData(activeTab, MEMBERS_LIMIT, CHANNELS_LIMIT)

  const renderTabContent = () => {
    switch (activeTab) {
      case '1':
        return (
          <RecentChatsTab
            recentDMs={recentDMs}
            recentChannels={recentChannels}
            onChatSelect={handleChatSelect}
          />
        )
      case '2':
        return (
          <MembersTab
            filteredMembers={filteredMembers}
            allMembers={allMembers}
            searchTerm={searchTerm}
            viewMore={viewMore}
            isLoading={isLoadingMembers}
            membersLimit={MEMBERS_LIMIT}
            onSearchChange={setSearchTerm}
            onToggleViewMore={toggleViewMore}
            onMemberSelect={handleChatSelect}
            onResetPagination={() => setViewMore(false)}
          />
        )
      case '3':
        return (
          <ChannelsTab
            filteredChannels={filteredChannels}
            allChannels={allChannels}
            searchTerm={channelSearchTerm}
            viewMore={viewMoreChannels}
            channelsLimit={CHANNELS_LIMIT} 
            onSearchChange={setChannelSearchTerm}
            onToggleViewMore={toggleViewMoreChannels}
            onChannelSelect={handleChatSelect}
            onResetPagination={() => setViewMoreChannels(false)}
          />
        )
      default:
        return null
    }
  }

  return (
    <div className="custom-channel-details">
      <DirectoryTabs
        activeTab={activeTab}
        onTabChange={setActiveTab}
        tabItems={tabItems}
      />
      <TabContent activeTab={activeTab}>
        <TabPane tabId="1">
          {activeTab === '1' && renderTabContent()}
        </TabPane>
        <TabPane tabId="2">
          {activeTab === '2' && renderTabContent()}
        </TabPane>
        <TabPane tabId="3">
          {activeTab === '3' && renderTabContent()}
        </TabPane>
      </TabContent>
    </div>
  )
}

export default Directory
