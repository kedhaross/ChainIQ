import React from 'react';
import { formatCurrency } from '../utils';

const CARD_HEIGHT = 200;
const PEEK_AMOUNT = 36;

const CardStack = ({ cards, topCardId, selectedCardId, onCardClick, userSettingsState, platformSettingsState }) => {
    const numCards = cards.length;
    const stackHeight = CARD_HEIGHT + Math.max(0, numCards - 1) * PEEK_AMOUNT;

    return (
        <div
            className="wallet-card-stack"
            style={{ height: `${stackHeight}px` }}
        >
            {cards.map((card, index) => {
                const isTop = index === 0;
                const topPos = index * PEEK_AMOUNT;
                const scale = 1 - index * 0.03;
                const zIndex = numCards - index;
                const isSelected = selectedCardId === card.id;
                const balanceDisplay = userSettingsState?.showCardBalance
                    ? formatCurrency(card.balance, userSettingsState.currency)
                    : '****';

                return (
                    <div
                        key={card.id}
                        className={`wallet-card card-${card.type}${card.isBlocked ? ' blocked' : ''}${card.isFrozen ? ' frozen' : ''}${isTop ? ' is-top' : ''}${isSelected ? ' is-active' : ''}`}
                        style={{
                            top: `${topPos}px`,
                            zIndex,
                            transform: `scale(${scale})`,
                            transformOrigin: 'top center',
                            height: `${CARD_HEIGHT}px`,
                        }}
                        onClick={() => onCardClick(card.id)}
                    >
                        <div className="wc-pattern"></div>
                        <div className="wc-row wc-top">
                            <div className="wc-brand">{platformSettingsState?.cardBrandName || 'Chain-IQ'}</div>
                            <div className="wc-type">{platformSettingsState?.cardTypes?.[card.type]?.name || card.type || 'Card'}</div>
                        </div>
                        <div className="wc-row wc-middle">
                            <div className="wc-chip">
                                <svg xmlns="http://www.w3.org/2000/svg" width="36" height="28" viewBox="0 0 40 30">
                                    <rect width="40" height="30" fill="#d4af37" rx="4"/>
                                    <path d="M10 15h20M20 5v20M15 10h10M15 20h10" stroke="#a88823" strokeWidth="1.5"/>
                                </svg>
                            </div>
                            <div className="wc-number">**** **** **** {card.cardNumber?.slice(-4)}</div>
                        </div>
                        <div className="wc-row wc-bottom">
                            <div className="wc-info">
                                <div className="wc-label">CARD HOLDER</div>
                                <div className="wc-value">{card.cardholderName || 'Card Holder'}</div>
                            </div>
                            <div className="wc-info wc-balance">
                                <div className="wc-label">BALANCE</div>
                                <div className="wc-value">{balanceDisplay}</div>
                            </div>
                            <div className="wc-network">
                                <i className="fab fa-cc-visa"></i>
                            </div>
                        </div>
                    </div>
                );
            })}
        </div>
    );
};

export default CardStack;
