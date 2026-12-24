const priceFormatter = new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD'
});

exports.formatPrice = function (price) {
    return priceFormatter.format(price);
};
