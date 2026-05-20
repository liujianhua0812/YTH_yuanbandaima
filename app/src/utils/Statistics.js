export function getQuartile (values) {
    values = values.sort((i1, i2) => i1 - i2)
    if (values.length === 0) {
        return [null, null, null, null, null]
    }
    let size = values.length - 1
    return [
        values[0],
        values[Math.round(size / 4)],
        values[Math.round(size / 2)],
        values[Math.round(size * 3 / 4)],
        values[size]
    ]
}

export function toFixedValue(value, precision) {
    let _value = parseFloat(value)
    if (isNaN(_value)) {
        return value
    }
    return parseFloat(_value.toFixed(precision))
}