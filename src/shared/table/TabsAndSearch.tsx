import { FC } from 'react'
import { ToolbarWithTabsAndSearchProps } from '../../types'
import TabHeader from '../../shared/tab/TabHeader'

const TabsAndSearch: FC<ToolbarWithTabsAndSearchProps> = ({
  showTabs = true,
  tabItems = [],
  activeTab = '',
  setActiveTab = () => {},

  // showSearch=true,
  // searchText,
  // setSearchText,
  // handleSetSearch,

  // showActionButton = true,
  // onActionClick = () => {},
  // actionButtonLabel = '',
  // actionButtonIconId = 'plus',
}) => {
  return (
    <div className="flex-between">
      {showTabs && (
        <TabHeader
          activeId={activeTab}
          setActiveId={(id) => {
            setActiveTab(id)
           
          }}
          tabs={tabItems}
        />
      )} 

      {/* <div className="flex-end members-toolbar">
      {showSearch &&<div className="login-form">
        <div className="login-input custom-search-input">
          <FormGroup className="text-start"> 
            <Input
              placeholder="Search..."
              type="text"
              value={searchText}
              onChange={(e) => {
                setSearchText(e.target.value)
                handleSetSearch(e.target.value)
              }}
            />
            <SvgIcon className="form-icon" iconId="search-header" />
          </FormGroup>
        </div>
      </div>}

        {showActionButton && (
          <div className="flex-between">
            <SolidButton
              icon="plus"
              title={actionButtonLabel}
              type="submit"
              color="secondary"
              className="Login-btn btn-member-action"
              onClick={onActionClick}
            >
              <SvgIcon className="plus" iconId={actionButtonIconId} />
            </SolidButton>
          </div>
        )}
      </div> */}
    </div>
  )
}

export default TabsAndSearch
