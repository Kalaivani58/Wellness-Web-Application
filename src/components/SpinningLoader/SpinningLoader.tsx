import './SpinningLoader.scss';

const SpinningLoader = () => {
  return (
    <div className="wrapper">
      <div className="dotSpinner">
        {[...Array(8)].map((_, index) => (
          <div key={index} className="dot" />
        ))}
      </div>
      
    </div>
  );
}

export default SpinningLoader;
