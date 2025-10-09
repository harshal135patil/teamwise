import { useState } from 'react'
import FaqsSection from './FaqsSection'
import Header from './Header'
import { TabContent, TabPane } from 'reactstrap'
import { useTableManager } from '../../../utils/hooks'
import { queries } from '../../../api'
import Pages from './Pages'
import Footer from './Footer'

const HelpSection = () => {
  const [activeTab, setActiveTab] = useState('1')
  const { params } = useTableManager()
  const { data, isLoading, isRefetching } = queries.useGetPages(params)
  const baseItem = [{ id: '1', label: 'FAQs',slug:'faqs' }]
  const otherArray =
    data?.data?.pages
      .filter((faq: any) => faq.status === 'active')
      .map((item, index) => ({
        ...item,
        id: `${index + baseItem.length + 1}`,
        dataId: item.id,
        label: item.title,
      }))
      .reverse() ?? []

  const tabArray = [...baseItem, ...otherArray]

  return (
    <div>
      <Header activeTab={activeTab} setActiveTab={setActiveTab} tabArray={tabArray} />
      <div className="main-help pt-3">
        <TabContent activeTab={activeTab}>
          <TabPane tabId="1">
            <FaqsSection />
          </TabPane>
          {otherArray.map((item) => (
            <TabPane tabId={item.id} key={item.id}>
              <Pages data={item} isLoading={isLoading} isRefetching={isRefetching} />
            </TabPane>
          ))}
        </TabContent>
      </div>
      <Footer />
    </div>
  )
}

export default HelpSection
