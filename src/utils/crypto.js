import CryptoJS from "crypto-js"

export const encryption = (text) => {
    return CryptoJS.AES.encrypt(text, process.env.cryptokey).toString()
}

export const decryption = (cipherText) => {
    return CryptoJS.AES.decrypt(cipherText, process.env.cryptokey).toString(CryptoJS.enc.Utf8)
}