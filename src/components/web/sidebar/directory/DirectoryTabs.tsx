import { Nav, NavItem, NavLink } from 'reactstrap'

interface TabItem {
    id: string
    label: string
}

interface DirectoryTabsProps {
    activeTab: string
    onTabChange: (tabId: string) => void
    tabItems: TabItem[]
}

const DirectoryTabs = ({ activeTab, onTabChange, tabItems }: DirectoryTabsProps) => {
    return (
        <div className="tab-section">
            <div className="tabs-wrapper">
                <Nav tabs className="mb-3" role="tablist">
                    {tabItems.map((tab) => (
                        <NavItem className="nav-item" role="presentation" key={tab.id}>
                            <NavLink
                                className={`nav-link ${tab.id === activeTab ? 'active' : ''}`}
                                id={`${tab.id}-tab`}
                                type="button"
                                role="tab"
                                onClick={() => onTabChange(tab.id)}
                            >
                                {tab.label}
                            </NavLink>
                        </NavItem>
                    ))}
                </Nav>
            </div>
        </div>
    )
}

export default DirectoryTabs
