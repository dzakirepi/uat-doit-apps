package utils

import (
	"errors"
	"os"
	"strconv"
	"time"

	"github.com/golang-jwt/jwt/v5"
)

// ========================================
// GENERATE JWT
// ========================================

func MakeToken(userID int64) (string, error) {

	secret := os.Getenv("JWT_SECRET")

	if len(secret) < 32 {
		return "", errors.New("JWT secret tidak valid")
	}

	now := time.Now()

	claims := jwt.RegisteredClaims{
		Subject:  strconv.FormatInt(userID, 10),
		Issuer:   "uat-management",
		IssuedAt: jwt.NewNumericDate(now),
		ExpiresAt: jwt.NewNumericDate(
			now.Add(8 * time.Hour),
		),
	}

	token := jwt.NewWithClaims(
		jwt.SigningMethodHS256,
		claims,
	)

	return token.SignedString([]byte(secret))
}

// ========================================
// VALIDATE JWT
// ========================================

func ParseToken(tokenString string) (int64, error) {

	secret := os.Getenv("JWT_SECRET")

	if len(secret) < 32 {
		return 0, errors.New("JWT secret tidak valid")
	}

	token, err := jwt.ParseWithClaims(
		tokenString,
		&jwt.RegisteredClaims{},
		func(token *jwt.Token) (interface{}, error) {
			return []byte(secret), nil
		},
		jwt.WithValidMethods([]string{"HS256"}),
		jwt.WithIssuer("uat-management"),
		jwt.WithExpirationRequired(),
	)

	if err != nil {
		return 0, err
	}

	if !token.Valid {
		return 0, errors.New("Token tidak valid")
	}

	claims, ok := token.Claims.(*jwt.RegisteredClaims)

	if !ok {
		return 0, errors.New("Claims tidak valid")
	}

	userID, err := strconv.ParseInt(claims.Subject, 10, 64)

	if err != nil {
		return 0, errors.New("User ID tidak valid")
	}

	if userID <= 0 {
		return 0, errors.New("User ID tidak valid")
	}

	return userID, nil
}
