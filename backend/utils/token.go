package utils

import (
	"errors"
	"os"
	"strconv"
	"time"

	"github.com/golang-jwt/jwt/v5"
)

// MakeToken membuat JWT token baru yang berlaku selama 8 jam dengan claims sub (subject).
func MakeToken(id int64) (string, error) {
	secretKey := []byte(os.Getenv("JWT_SECRET"))
	if len(secretKey) == 0 {
		return "", errors.New("JWT_SECRET environment variable tidak boleh kosong")
	}

	claims := jwt.MapClaims{
		"sub": strconv.FormatInt(id, 10),
		"exp": time.Now().Add(8 * time.Hour).Unix(),
		"iat": time.Now().Unix(),
	}

	token := jwt.NewWithClaims(jwt.SigningMethodHS256, claims)
	return token.SignedString(secretKey)
}

// ParseToken memvalidasi string JWT token dan mengembalikan User ID yang tersimpan di dalamnya.
func ParseToken(raw string) (int64, error) {
	if raw == "" {
		return 0, errors.New("token kosong")
	}

	secretKey := []byte(os.Getenv("JWT_SECRET"))

	keyFunc := func(t *jwt.Token) (interface{}, error) {
		// Validasi tipe signing method untuk mencegah alg: none attack
		if _, ok := t.Method.(*jwt.SigningMethodHMAC); !ok {
			return nil, errors.New("metode signing token tidak valid")
		}
		return secretKey, nil
	}

	// Parsing token dengan pengamanan metode eksplisit bawaan jwt/v5
	token, err := jwt.Parse(raw, keyFunc, jwt.WithValidMethods([]string{"HS256"}))
	if err != nil || !token.Valid {
		return 0, errors.New("token tidak valid atau kedaluwarsa")
	}

	claims, ok := token.Claims.(jwt.MapClaims)
	if !ok {
		return 0, errors.New("klaim token tidak valid")
	}

	// Mengambil subject menggunakan method bawaan jwt/v5 untuk performa & tipe data aman
	subject, err := claims.GetSubject()
	if err != nil || subject == "" {
		return 0, errors.New("subject token tidak ditemukan")
	}

	// Konversi kembali subject string menjadi int64
	userID, err := strconv.ParseInt(subject, 10, 64)
	if err != nil {
		return 0, errors.New("format user id di dalam token tidak valid")
	}

	return userID, nil
}
