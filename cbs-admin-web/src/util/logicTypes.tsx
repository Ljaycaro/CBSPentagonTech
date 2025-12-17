export const eitherFrom = (options : string[], value : string) : boolean => {
    return options.find( (option) => option === value ) !== undefined;
}