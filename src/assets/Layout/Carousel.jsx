import Carousel from 'react-bootstrap/Carousel';
import '../../App.css';
function NoTransitionExample({ images = [] }) {
  const imageStyle = {
    maxHeight: '40em',
    objectFit: 'cover',
    objectPosition: 'center',
  };

  return (
    <div className="full-width-carousel">
      <Carousel slide={true}>
        {images.map((item, index) => (
        <Carousel.Item key={index}>
          <img
            className="d-block w-100"
            style={imageStyle}
            src={item.url}
            alt={item.alt}
          />
          <Carousel.Caption>
            <h3>First slide label</h3>
            <p>Nulla vitae elit libero, a pharetra augue mollis interdum.</p>
          </Carousel.Caption>
        </Carousel.Item>
        ))}
      </Carousel>
    </div>
  );
}

export default NoTransitionExample;