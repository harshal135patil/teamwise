import { FC } from 'react'
import { Accordion, AccordionBody, AccordionItem } from 'reactstrap'
import { AccordionSectionProps } from '../../types'
import { CardWrapper } from '../card'
import { SvgIcon } from '../icons'

const AccordionSection: FC<AccordionSectionProps> = ({ accordionId, open, toggle, title, subtitle, children }) => {
  return (
    <CardWrapper
      headerProps={{ onClick: () => toggle(accordionId) }}
      heading={{
        title,
        subtitle,
        headerChildren: <SvgIcon iconId="drop-down" className="common-svg-hw" />,
      }}
    >
      <Accordion open={open} toggle={toggle}>
        <AccordionItem className="no-border custom-item-according">
          <AccordionBody accordionId={accordionId}>{children}</AccordionBody>
        </AccordionItem>
      </Accordion>
    </CardWrapper>
  )
}

export default AccordionSection
