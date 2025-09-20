import { Form, Formik } from 'formik'
import { Col, Container, Row } from 'reactstrap'
import { TeamRole } from '../../../constants'
import { CardWrapper } from '../../../shared/card'
import { RadioInput, TagInput, TextInput } from '../../../shared/form-fields'

const CreateCustomFieldNew = () => {
  return (
    <Container fluid>
      <CardWrapper heading={{ title: 'create_custom_field' }}>
        <Formik
          onSubmit={() => console.log('Hello')}
          initialValues={{
            field_name: '',
            description: '',
            is_mandatory: false,
            is_user_editable: false,
            is_user_add_value: false,
            value: '',
          }}
        >
          {({ values }) => (
            <Form>
              <Row>
                <Col md="6" style={{ borderRight: '1px dotted ' }}>
                  <TextInput
                    layout="vertical"
                    className="custom-input"
                    formGroupClass="margin-b-25"
                    label="give_your_field_a_name"
                    name="field_name"
                    labelClass="margin-b-10"
                    placeholder={'enter_custom_field_name'}
                  />
                  <TextInput
                    layout="vertical"
                    formGroupClass="margin-b-25"
                    labelClass="margin-b-10"
                    className="custom-input"
                    label="description_of_the_field"
                    name="description"
                    placeholder="enter_description"
                  />
                  <RadioInput
                    name="value"
                    labelClass="margin-b-19"
                    label="Enter values for this field"
                    options={[
                      { label: 'Provide a list of values from which to select', value: TeamRole.Admin },
                      { label: 'Allow users to pick other team members as a value', value: '' },
                    ]}
                    wrapperClass="radio-secondary"
                    formGroupClass="mb-3"
                  />

                  {values?.value && ( 
                    <TagInput
                      layout="vertical"
                      formGroupClass="margin-b-20"
                      helperText="List allowed extensions separated by commas. Leave empty to allow all."
                      name="allowed_file_upload_types"
                      placeholder="upload_types_placeholder"
                      //   label="allowed_file_upload_types"
                    />
                  )}
                </Col>
              </Row>
            </Form>
          )}
        </Formik>
      </CardWrapper>
    </Container>
  )
}

export default CreateCustomFieldNew
