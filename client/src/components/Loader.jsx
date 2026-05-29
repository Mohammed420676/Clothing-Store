import React from 'react';
import './Loader.css';

const Loader = ({ small = false, label = 'ThreadLine' }) => {
  if (small) {
    return (
      <div className="tl-loader tl-loader--small" role="status" aria-label="Loading">
        <span className="tl-loader__ring" />
        <span className="tl-loader__label">{label}</span>
      </div>
    );
  }

  return (
    <div className="tl-loader tl-loader--fullscreen" role="status" aria-label="Loading">
      <div className="tl-loader__brand">
        <span className="tl-loader__tag">{label}</span>
        <p className="tl-loader__text">Curating your look</p>
      </div>
      <div className="tl-loader__hanger" aria-hidden="true">
        <span className="tl-loader__bar" />
        <span className="tl-loader__hook" />
        <span className="tl-loader__garment" />
      </div>
      <div className="tl-loader__dots" aria-hidden="true">
        <span />
        <span />
        <span />
      </div>
    </div>
  );
};

export default Loader;
