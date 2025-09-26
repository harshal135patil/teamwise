import { useState } from 'react'
import { FormGroup, Input } from 'reactstrap'
import { mutations } from '../../../../api'
import { SvgIcon } from '../../../../shared/icons'
import { useAppSelector } from '../../../../store/hooks'
import DoNotDisturbModal from '../../chat/modals/DoNotDisturb'

const DoNotDisturb = () => {
  const { userTeamData } = useAppSelector((store) => store.team)
  const [doNotDisturb, setDoNotDisturb] = useState(userTeamData?.do_not_disturb || false)
  const [doNotDisturbModal, setDoNotDisturbModal] = useState(false)
  const { mutate } = mutations.useDoNotDisturb()

  const handleDoNotDisturbToggle = () => {
    if (doNotDisturb) {
      mutate(
        {
          value: false,
        },
        {
          onSuccess: () => {
            setDoNotDisturb(!doNotDisturb)
          },
        },
      )
    } else if (!doNotDisturb) setDoNotDisturbModal(!doNotDisturbModal)
  }

  return (
    <>
      <li className="chat-item" onClick={handleDoNotDisturbToggle}>
        <SvgIcon className="common-svg-hw dnd" iconId="dnd" />
        Do Not Disturb
        <FormGroup switch>
          <Input type="switch" checked={doNotDisturb} onChange={handleDoNotDisturbToggle} />
        </FormGroup>
      </li>
      <DoNotDisturbModal
        isOpen={doNotDisturbModal}
        toggle={() => setDoNotDisturb(!doNotDisturb)}
        toggleModal={() => setDoNotDisturbModal(false)}
      />
    </>
  )
}

export default DoNotDisturb
