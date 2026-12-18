import { css } from 'lit';

export const cardStyles = css`
  :host {
    display: block;
  }
  ha-card {
    padding: 12px 14px;
    color: var(--primary-text-color);
  }
  .title {
    font-size: 16px;
    font-weight: 500;
    margin-bottom: 4px;
  }
  svg {
    width: 100%;
    display: block;
    overflow: visible;
  }
  svg text {
    font-family: var(--ha-font-family-body, Roboto, system-ui, sans-serif);
  }
  .flow {
    stroke-dasharray: 8 5;
    animation: flow 0.7s linear infinite;
  }
  @keyframes flow {
    to {
      stroke-dashoffset: -26;
    }
  }
  .bar-up {
    animation: bar-up 1s linear infinite;
  }
  .bar-down {
    animation: bar-down 1s linear infinite;
  }
  @keyframes bar-up {
    to {
      transform: translateY(-10px);
    }
  }
  @keyframes bar-down {
    to {
      transform: translateY(10px);
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .flow,
    .bar-up,
    .bar-down {
      animation: none;
    }
  }
  [data-entity],
  [data-button] {
    cursor: pointer;
  }
  .main {
    font-size: 16px;
    font-weight: 500;
    margin-top: 2px;
  }
  .sub {
    font-size: 12px;
    color: var(--secondary-text-color);
    margin-top: 2px;
  }
  .btns {
    display: flex;
    gap: 8px;
    margin-top: 10px;
  }
  .btn {
    flex: 1;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 6px;
    padding: 8px;
    border-radius: 10px;
    background: var(--secondary-background-color, #2c2c2e);
    font-size: 14px;
    user-select: none;
  }
  .btn.on {
    background: rgba(255, 138, 80, 0.22);
    color: #ff8a50;
  }
  .btn.disabled {
    opacity: 0.4;
    cursor: default;
  }
  .btn ha-icon {
    --mdc-icon-size: 18px;
  }
`;
