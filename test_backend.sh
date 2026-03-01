#!/bin/bash

# Скрипт для тестирования Backend API

API_BASE="http://localhost:3000/api"
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

echo "═══════════════════════════════════════════════════════════════════════════"
echo "                    ТЕСТИРОВАНИЕ BACKEND API"
echo "═══════════════════════════════════════════════════════════════════════════"
echo ""

test_endpoint() {
    local name=$1
    local method=$2
    local url=$3
    local data=$4
    
    echo -n "Тест: $name ... "
    
    if [ "$method" = "GET" ]; then
        response=$(curl -s -w "\n%{http_code}" "$url")
    elif [ "$method" = "POST" ]; then
        response=$(curl -s -w "\n%{http_code}" -X POST -H "Content-Type: application/json" -d "$data" "$url")
    else
        response=$(curl -s -w "\n%{http_code}" -X "$method" "$url")
    fi
    
    http_code=$(echo "$response" | tail -n1)
    body=$(echo "$response" | sed '$d')
    
    if [ "$http_code" -ge 200 ] && [ "$http_code" -lt 300 ]; then
        echo -e "${GREEN}✓ OK (${http_code})${NC}"
        if [ ! -z "$body" ] && [ "$body" != "[]" ] && [ "$body" != "null" ]; then
            echo "  Ответ: $(echo "$body" | head -c 100)..."
        fi
    elif [ "$http_code" -eq 401 ] || [ "$http_code" -eq 403 ]; then
        echo -e "${YELLOW}⚠ Требуется авторизация (${http_code})${NC}"
    else
        echo -e "${RED}✗ ОШИБКА (${http_code})${NC}"
        echo "  Ответ: $body"
    fi
    echo ""
}

# 1. Справочники (публичные endpoints)
echo "📚 СПРАВОЧНИКИ"
echo "───────────────────────────────────────────────────────────────────────────"

test_endpoint "Типы объявлений" "GET" "$API_BASE/listing-types"
test_endpoint "Производители" "GET" "$API_BASE/manufacturers"
test_endpoint "Категории материалов" "GET" "$API_BASE/categories/materials"
test_endpoint "Категории услуг" "GET" "$API_BASE/categories/services"
test_endpoint "Единицы измерения" "GET" "$API_BASE/units"
test_endpoint "Типы доставки" "GET" "$API_BASE/delivery-types"
test_endpoint "Регионы" "GET" "$API_BASE/regions"
test_endpoint "Регионы верхнего уровня" "GET" "$API_BASE/regions/top-level"

# 2. Объявления (публичные endpoints)
echo "📋 ОБЪЯВЛЕНИЯ"
echo "───────────────────────────────────────────────────────────────────────────"

test_endpoint "Список объявлений" "GET" "$API_BASE/listings?page=1&limit=5"
test_endpoint "Только материалы" "GET" "$API_BASE/listings/materials?page=1&limit=5"
test_endpoint "Только услуги" "GET" "$API_BASE/listings/services?page=1&limit=5"

# 3. Проверка структуры ответов
echo "🔍 ПРОВЕРКА СТРУКТУРЫ ДАННЫХ"
echo "───────────────────────────────────────────────────────────────────────────"

echo "Типы объявлений:"
curl -s "$API_BASE/listing-types" | python3 -m json.tool 2>/dev/null || echo "Ошибка парсинга JSON"
echo ""

echo "Категории материалов (первые 3):"
curl -s "$API_BASE/categories/materials" | python3 -m json.tool 2>/dev/null | head -20 || echo "Ошибка парсинга JSON"
echo ""

echo "Список объявлений (структура):"
curl -s "$API_BASE/listings?page=1&limit=1" | python3 -m json.tool 2>/dev/null | head -30 || echo "Ошибка парсинга JSON"
echo ""

echo "═══════════════════════════════════════════════════════════════════════════"
echo "Тестирование завершено!"
echo "═══════════════════════════════════════════════════════════════════════════"
