import Row from 'react-bootstrap/Row';

function AutoLayoutVariableExample({ children }) {
  return (
    <div className="my-4">
      <Row xs={1} md={3} className="g-4 justify-content-center">
        {children}
      </Row>
    </div>
  );
}

export default AutoLayoutVariableExample;
