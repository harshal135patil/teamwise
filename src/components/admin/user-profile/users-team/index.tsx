// import { Accordion, AccordionBody, AccordionItem, Col } from 'reactstrap'
// import CardWrapper from '../../../../shared/card/CardWrapper'
// import SvgIcon from '../../../../shared/icons/SvgIcon'
// import { useToggle } from '../../../../utils/hooks'
// import { Team } from '../../../../types'
// import { useState } from 'react'

const UserTeams = () => {
  //   const { open, toggle } = useToggle('1')
  //   const [teams, setteam] = useState([])
  return (
    <></>
    // <Col xl="12">
    //   <CardWrapper
    //     headerProps={{ onClick: () => toggle('3') }}
    //     className="custom-according"
    //     heading={{
    //       title: 'my_teams',
    //       subtitle: `this_account_is_connected_to_teams`,
    //       headerChildren: <SvgIcon iconId="drop-down" className="common-svg-hw" />,
    //     }}
    //   >
    //     <Accordion open={open} toggle={toggle}>
    //       <AccordionItem className="no-border custom-item-according">
    //         <AccordionBody accordionId="3">
    //           <ul className={`team-group custom-scrollbar margin-b-19`}>
    //             {teams.map((team: Team) => {
    //               return (
    //                 <></>
    //                 <li className="team-data team-btn" key={team.id}>
    //                   <div className="team-des">
    //                     <div className="user-info">
    //                       <span>{getInitials(team.name)}</span>
    //                     </div>
    //                     <div className="user-data">
    //                       <h5>{team.name}</h5>
    //                       <span className="divider-text">
    //                         {team.memberCount} {team.memberCount > 1 ? t('members') : t('member')}
    //                       </span>
    //                     </div>
    //                   </div>
    //                   <SolidButton
    //                     loading={isPending}
    //                     onClick={() => handleShare(team.id, team.status)}
    //                     className={className}
    //                     disabled={disabled}
    //                   >
    //                     {label}
    //                   </SolidButton>
    //                 </li>
    //               )
    //             })}
    //           </ul>
    //         </AccordionBody>
    //       </AccordionItem>
    //     </Accordion>
    //   </CardWrapper>
    // </Col>
  )
}

export default UserTeams
