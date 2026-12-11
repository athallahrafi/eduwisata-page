import { Container } from 'react-bootstrap';
import Row from 'react-bootstrap/Row';

function AutoLayoutVariableExample({ children }) {
  return (
    <Container className="my-4 px-5 flex-md-row justify-content-beetween">
      <Row xs={1} md={3} className="g-4 justify-content-center">
        {children}
      </Row>
    </Container>
  );
}

export default AutoLayoutVariableExample;