"""Seed popular coding problems with test cases and Python templates.

Each problem carries a reference solution that is spliced into the generated
driver code and executed for every test case, so expected outputs come from the
exact program Judge0 will run. Hand-written example outputs are asserted
against it. Problems whose title already exists are skipped.

Usage (from backend/): python -m scripts.seed_coding_problems [--dry-run]
"""

import json
import subprocess
import sys
import tempfile
from dataclasses import dataclass, field
from typing import Any

from sqlalchemy.exc import SQLAlchemyError
from sqlmodel import Session, select

from app.coding_problems.flows import CANDIDATE_CODE_STUB
from app.coding_problems.models import CodingProblem
from app.database.database import engine
from app.enums import Difficulty
from app.language_templates.models import ProblemLanguageTemplate
from app.programming_languages.models import ProgrammingLanguage
from app.test_cases.models import ProblemTestCase

PYTHON_LANGUAGE_NAME = "Python"


@dataclass
class Example:
    input: dict
    expected_output: Any
    explanation: str | None = None


@dataclass
class Problem:
    title: str
    difficulty: Difficulty
    prompt: str
    time_complexity: str
    space_complexity: str
    method: str
    signature: str  # Parameters and return annotation, e.g. "(self, s: str) -> bool"
    params: list[str]
    reference: str  # Body of a reference `Solution` class, used to compute outputs
    examples: list[Example]
    hidden_inputs: list[dict]
    # Applied to `result` in the driver when the answer may be returned in any order
    normalize: str | None = None
    imports: list[str] = field(default_factory=list)

    @property
    def starter_code(self) -> str:
        header = "".join(f"{line}\n" for line in self.imports)
        if header:
            header += "\n"
        return (
            f"{header}class Solution:\n"
            f"    def {self.method}{self.signature}:\n"
            "        # Write your solution here\n"
            "        pass"
        )

    @property
    def driver_code(self) -> str:
        args = ", ".join(f'data["{param}"]' for param in self.params)
        normalize = f"    result = {self.normalize}\n" if self.normalize else ""
        return (
            "import json\n"
            "import sys\n"
            "\n"
            f"{CANDIDATE_CODE_STUB}\n"
            "\n"
            'if __name__ == "__main__":\n'
            "    data = json.loads(sys.stdin.read())\n"
            "    solution = Solution()\n"
            f"    result = solution.{self.method}({args})\n"
            f"{normalize}"
            "    print(json.dumps(result))\n"
        )


LIST = ["from typing import List"]

PROBLEMS: list[Problem] = [
    # ---------------------------------------------------------------- Easy
    Problem(
        title="Valid Palindrome",
        difficulty=Difficulty.EASY,
        prompt=(
            "Given a string `s`, return `true` if it reads the same forwards and "
            "backwards once every letter is lowercased and every character that is "
            "not a letter or digit is removed. Otherwise return `false`.\n\n"
            "An empty string counts as a palindrome."
        ),
        time_complexity="O(n)",
        space_complexity="O(1)",
        method="isPalindrome",
        signature="(self, s: str) -> bool",
        params=["s"],
        reference="""
class Solution:
    def isPalindrome(self, s):
        left, right = 0, len(s) - 1
        while left < right:
            if not s[left].isalnum():
                left += 1
            elif not s[right].isalnum():
                right -= 1
            elif s[left].lower() != s[right].lower():
                return False
            else:
                left += 1
                right -= 1
        return True
""",
        examples=[
            Example(
                {"s": "A man, a plan, a canal: Panama"},
                True,
                'After cleaning, the string becomes "amanaplanacanalpanama".',
            ),
            Example({"s": "race a car"}, False),
            Example({"s": " "}, True),
        ],
        hidden_inputs=[
            {"s": "0P"},
            {"s": "ab_a"},
            {"s": "No 'x' in Nixon"},
            {"s": "a"},
            {"s": ".,"},
            {"s": "Was it a car or a cat I saw?"},
        ],
    ),
    Problem(
        title="Valid Anagram",
        difficulty=Difficulty.EASY,
        prompt=(
            "Given two strings `s` and `t`, return `true` if `t` uses exactly the "
            "same characters as `s`, each the same number of times, and `false` "
            "otherwise."
        ),
        time_complexity="O(n)",
        space_complexity="O(1)",
        method="isAnagram",
        signature="(self, s: str, t: str) -> bool",
        params=["s", "t"],
        reference="""
from collections import Counter

class Solution:
    def isAnagram(self, s, t):
        return Counter(s) == Counter(t)
""",
        examples=[
            Example({"s": "anagram", "t": "nagaram"}, True),
            Example({"s": "rat", "t": "car"}, False),
        ],
        hidden_inputs=[
            {"s": "a", "t": "ab"},
            {"s": "", "t": ""},
            {"s": "aacc", "t": "ccac"},
            {"s": "listen", "t": "silent"},
            {"s": "abc", "t": "cba"},
        ],
    ),
    Problem(
        title="Contains Duplicate",
        difficulty=Difficulty.EASY,
        prompt=(
            "Given an integer array `nums`, return `true` if any value appears more "
            "than once, and `false` if every element is distinct."
        ),
        time_complexity="O(n)",
        space_complexity="O(n)",
        method="containsDuplicate",
        signature="(self, nums: List[int]) -> bool",
        params=["nums"],
        imports=LIST,
        reference="""
class Solution:
    def containsDuplicate(self, nums):
        return len(set(nums)) != len(nums)
""",
        examples=[
            Example({"nums": [1, 2, 3, 1]}, True, "The value 1 appears twice."),
            Example({"nums": [1, 2, 3, 4]}, False),
            Example({"nums": [1, 1, 1, 3, 3, 4, 3, 2, 4, 2]}, True),
        ],
        hidden_inputs=[
            {"nums": [1]},
            {"nums": [-1, -1]},
            {"nums": [0, 4, 5, 0, 3, 6]},
            {"nums": [7, 8, 9, 10, 11, 12]},
            {"nums": [1000000000, -1000000000, 1000000000]},
        ],
    ),
    Problem(
        title="Best Time to Buy and Sell Stock",
        difficulty=Difficulty.EASY,
        prompt=(
            "You are given an array `prices` where `prices[i]` is the price of a "
            "stock on day `i`.\n\n"
            "Choose one day to buy and a later day to sell. Return the maximum "
            "profit you can make from that single transaction, or `0` if no "
            "profitable transaction exists."
        ),
        time_complexity="O(n)",
        space_complexity="O(1)",
        method="maxProfit",
        signature="(self, prices: List[int]) -> int",
        params=["prices"],
        imports=LIST,
        reference="""
class Solution:
    def maxProfit(self, prices):
        lowest = float("inf")
        best = 0
        for price in prices:
            lowest = min(lowest, price)
            best = max(best, price - lowest)
        return best
""",
        examples=[
            Example(
                {"prices": [7, 1, 5, 3, 6, 4]},
                5,
                "Buy on day 1 (price 1) and sell on day 4 (price 6) for a profit of 5.",
            ),
            Example(
                {"prices": [7, 6, 4, 3, 1]},
                0,
                "Prices only fall, so no profitable transaction exists.",
            ),
        ],
        hidden_inputs=[
            {"prices": [1]},
            {"prices": [2, 4, 1]},
            {"prices": [3, 2, 6, 5, 0, 3]},
            {"prices": [1, 2, 3, 4, 5]},
            {"prices": [2, 1, 2, 1, 0, 1, 2]},
        ],
    ),
    Problem(
        title="Valid Parentheses",
        difficulty=Difficulty.EASY,
        prompt=(
            "Given a string `s` containing only the characters `(`, `)`, `{`, `}`, "
            "`[` and `]`, return `true` if the brackets are valid.\n\n"
            "A string is valid when every opening bracket is closed by the same "
            "type of bracket, and brackets close in the reverse order they were "
            "opened."
        ),
        time_complexity="O(n)",
        space_complexity="O(n)",
        method="isValid",
        signature="(self, s: str) -> bool",
        params=["s"],
        reference="""
class Solution:
    def isValid(self, s):
        pairs = {")": "(", "]": "[", "}": "{"}
        stack = []
        for char in s:
            if char in pairs:
                if not stack or stack.pop() != pairs[char]:
                    return False
            else:
                stack.append(char)
        return not stack
""",
        examples=[
            Example({"s": "()"}, True),
            Example({"s": "()[]{}"}, True),
            Example({"s": "(]"}, False),
            Example({"s": "([])"}, True),
        ],
        hidden_inputs=[
            {"s": "("},
            {"s": "]"},
            {"s": "([)]"},
            {"s": "{[]}"},
            {"s": "(((())))[]{}"},
            {"s": "(()"},
        ],
    ),
    Problem(
        title="Missing Number",
        difficulty=Difficulty.EASY,
        prompt=(
            "Given an array `nums` of `n` distinct numbers taken from the range "
            "`[0, n]`, return the one number in that range that is missing from "
            "the array."
        ),
        time_complexity="O(n)",
        space_complexity="O(1)",
        method="missingNumber",
        signature="(self, nums: List[int]) -> int",
        params=["nums"],
        imports=LIST,
        reference="""
class Solution:
    def missingNumber(self, nums):
        n = len(nums)
        return n * (n + 1) // 2 - sum(nums)
""",
        examples=[
            Example(
                {"nums": [3, 0, 1]},
                2,
                "n = 3, so the range is [0, 3]. The number 2 is missing.",
            ),
            Example({"nums": [0, 1]}, 2),
            Example({"nums": [9, 6, 4, 2, 3, 5, 7, 0, 1]}, 8),
        ],
        hidden_inputs=[
            {"nums": [0]},
            {"nums": [1]},
            {"nums": [1, 2, 3, 4, 5]},
            {"nums": [5, 4, 3, 2, 1, 0]},
            {"nums": [0, 2]},
        ],
    ),
    Problem(
        title="Climbing Stairs",
        difficulty=Difficulty.EASY,
        prompt=(
            "You are climbing a staircase that takes `n` steps to reach the top. "
            "Each move you climb either 1 or 2 steps.\n\n"
            "Return the number of distinct ways to reach the top."
        ),
        time_complexity="O(n)",
        space_complexity="O(1)",
        method="climbStairs",
        signature="(self, n: int) -> int",
        params=["n"],
        reference="""
class Solution:
    def climbStairs(self, n):
        previous, current = 1, 1
        for _ in range(n - 1):
            previous, current = current, previous + current
        return current
""",
        examples=[
            Example({"n": 2}, 2, "Either 1 + 1 or 2."),
            Example({"n": 3}, 3, "1 + 1 + 1, 1 + 2, or 2 + 1."),
        ],
        hidden_inputs=[{"n": 1}, {"n": 4}, {"n": 5}, {"n": 10}, {"n": 45}],
    ),
    Problem(
        title="Binary Search",
        difficulty=Difficulty.EASY,
        prompt=(
            "Given an array of distinct integers `nums` sorted in ascending order "
            "and an integer `target`, return the index of `target` in `nums`, or "
            "`-1` if it is not present.\n\n"
            "Your solution should run in `O(log n)` time."
        ),
        time_complexity="O(log n)",
        space_complexity="O(1)",
        method="search",
        signature="(self, nums: List[int], target: int) -> int",
        params=["nums", "target"],
        imports=LIST,
        reference="""
class Solution:
    def search(self, nums, target):
        low, high = 0, len(nums) - 1
        while low <= high:
            mid = (low + high) // 2
            if nums[mid] == target:
                return mid
            if nums[mid] < target:
                low = mid + 1
            else:
                high = mid - 1
        return -1
""",
        examples=[
            Example(
                {"nums": [-1, 0, 3, 5, 9, 12], "target": 9},
                4,
                "9 is at index 4.",
            ),
            Example(
                {"nums": [-1, 0, 3, 5, 9, 12], "target": 2},
                -1,
                "2 does not appear in nums.",
            ),
        ],
        hidden_inputs=[
            {"nums": [5], "target": 5},
            {"nums": [5], "target": -5},
            {"nums": [1, 3, 5, 7, 9, 11, 13], "target": 1},
            {"nums": [1, 3, 5, 7, 9, 11, 13], "target": 13},
            {"nums": [2, 4, 6, 8], "target": 7},
        ],
    ),
    Problem(
        title="Majority Element",
        difficulty=Difficulty.EASY,
        prompt=(
            "Given an array `nums` of size `n`, return the majority element: the "
            "value that appears more than `n / 2` times.\n\n"
            "You may assume the majority element always exists."
        ),
        time_complexity="O(n)",
        space_complexity="O(1)",
        method="majorityElement",
        signature="(self, nums: List[int]) -> int",
        params=["nums"],
        imports=LIST,
        reference="""
class Solution:
    def majorityElement(self, nums):
        candidate, count = None, 0
        for num in nums:
            if count == 0:
                candidate = num
            count += 1 if num == candidate else -1
        return candidate
""",
        examples=[
            Example({"nums": [3, 2, 3]}, 3),
            Example({"nums": [2, 2, 1, 1, 1, 2, 2]}, 2),
        ],
        hidden_inputs=[
            {"nums": [1]},
            {"nums": [6, 5, 5]},
            {"nums": [-1, -1, 2, -1]},
            {"nums": [4, 4, 4, 1, 2, 4, 3]},
            {"nums": [8, 9, 8, 9, 8]},
        ],
    ),
    # -------------------------------------------------------------- Medium
    Problem(
        title="Group Anagrams",
        difficulty=Difficulty.MEDIUM,
        prompt=(
            "Given an array of strings `strs`, group the strings that are anagrams "
            "of each other.\n\n"
            "You may return the groups, and the strings within each group, in any "
            "order."
        ),
        time_complexity="O(n * k log k)",
        space_complexity="O(n * k)",
        method="groupAnagrams",
        signature="(self, strs: List[str]) -> List[List[str]]",
        params=["strs"],
        imports=LIST,
        normalize="sorted(sorted(group) for group in result)",
        reference="""
from collections import defaultdict

class Solution:
    def groupAnagrams(self, strs):
        groups = defaultdict(list)
        for word in strs:
            groups["".join(sorted(word))].append(word)
        return list(groups.values())
""",
        examples=[
            Example(
                {"strs": ["eat", "tea", "tan", "ate", "nat", "bat"]},
                [["ate", "eat", "tea"], ["bat"], ["nat", "tan"]],
                '"bat" has no anagram in the list, while "nat"/"tan" and '
                '"ate"/"eat"/"tea" each form a group.',
            ),
            Example({"strs": [""]}, [[""]]),
            Example({"strs": ["a"]}, [["a"]]),
        ],
        hidden_inputs=[
            {"strs": ["", ""]},
            {"strs": ["abc", "bca", "cab", "xyz", "zyx", "q"]},
            {"strs": ["ab", "ba", "abc", "cba", "a"]},
            {"strs": ["listen", "silent", "enlist", "google", "gogole"]},
        ],
    ),
    Problem(
        title="Top K Frequent Elements",
        difficulty=Difficulty.MEDIUM,
        prompt=(
            "Given an integer array `nums` and an integer `k`, return the `k` most "
            "frequent elements.\n\n"
            "The answer is guaranteed to be unique, and you may return it in any "
            "order."
        ),
        time_complexity="O(n)",
        space_complexity="O(n)",
        method="topKFrequent",
        signature="(self, nums: List[int], k: int) -> List[int]",
        params=["nums", "k"],
        imports=LIST,
        normalize="sorted(result)",
        reference="""
from collections import Counter

class Solution:
    def topKFrequent(self, nums, k):
        return [num for num, _ in Counter(nums).most_common(k)]
""",
        examples=[
            Example({"nums": [1, 1, 1, 2, 2, 3], "k": 2}, [1, 2]),
            Example({"nums": [1], "k": 1}, [1]),
        ],
        hidden_inputs=[
            {"nums": [4, 4, 4, 4, 5, 5, 5, 6, 6, 7], "k": 3},
            {"nums": [-1, -1, 2, 2, 2, 3], "k": 1},
            {"nums": [5, 3, 1, 1, 1, 3, 73, 1], "k": 2},
            {"nums": [9, 8, 7], "k": 3},
        ],
    ),
    Problem(
        title="Product of Array Except Self",
        difficulty=Difficulty.MEDIUM,
        prompt=(
            "Given an integer array `nums`, return an array `answer` where "
            "`answer[i]` is the product of every element of `nums` except "
            "`nums[i]`.\n\n"
            "Solve it in `O(n)` time without using division."
        ),
        time_complexity="O(n)",
        space_complexity="O(1) extra",
        method="productExceptSelf",
        signature="(self, nums: List[int]) -> List[int]",
        params=["nums"],
        imports=LIST,
        reference="""
class Solution:
    def productExceptSelf(self, nums):
        answer = [1] * len(nums)
        prefix = 1
        for i in range(len(nums)):
            answer[i] = prefix
            prefix *= nums[i]
        suffix = 1
        for i in range(len(nums) - 1, -1, -1):
            answer[i] *= suffix
            suffix *= nums[i]
        return answer
""",
        examples=[
            Example({"nums": [1, 2, 3, 4]}, [24, 12, 8, 6]),
            Example({"nums": [-1, 1, 0, -3, 3]}, [0, 0, 9, 0, 0]),
        ],
        hidden_inputs=[
            {"nums": [2, 3]},
            {"nums": [0, 0]},
            {"nums": [5, 0, 2]},
            {"nums": [1, 1, 1, 1]},
            {"nums": [-2, -3, 4, 5]},
        ],
    ),
    Problem(
        title="Longest Substring Without Repeating Characters",
        difficulty=Difficulty.MEDIUM,
        prompt=(
            "Given a string `s`, return the length of the longest substring that "
            "contains no repeated characters."
        ),
        time_complexity="O(n)",
        space_complexity="O(min(n, m))",
        method="lengthOfLongestSubstring",
        signature="(self, s: str) -> int",
        params=["s"],
        reference="""
class Solution:
    def lengthOfLongestSubstring(self, s):
        last_seen = {}
        start = best = 0
        for i, char in enumerate(s):
            if last_seen.get(char, -1) >= start:
                start = last_seen[char] + 1
            last_seen[char] = i
            best = max(best, i - start + 1)
        return best
""",
        examples=[
            Example({"s": "abcabcbb"}, 3, 'The answer is "abc", with length 3.'),
            Example({"s": "bbbbb"}, 1, 'The answer is "b", with length 1.'),
            Example(
                {"s": "pwwkew"},
                3,
                'The answer is "wke". "pwke" is a subsequence, not a substring.',
            ),
        ],
        hidden_inputs=[
            {"s": ""},
            {"s": " "},
            {"s": "dvdf"},
            {"s": "abba"},
            {"s": "tmmzuxt"},
            {"s": "abcdefghijklmnopqrstuvwxyz"},
        ],
    ),
    Problem(
        title="Container With Most Water",
        difficulty=Difficulty.MEDIUM,
        prompt=(
            "You are given an integer array `height` of length `n`. Line `i` is "
            "drawn vertically from `(i, 0)` to `(i, height[i])`.\n\n"
            "Pick two lines that, together with the x-axis, form a container. "
            "Return the maximum amount of water such a container can hold."
        ),
        time_complexity="O(n)",
        space_complexity="O(1)",
        method="maxArea",
        signature="(self, height: List[int]) -> int",
        params=["height"],
        imports=LIST,
        reference="""
class Solution:
    def maxArea(self, height):
        left, right = 0, len(height) - 1
        best = 0
        while left < right:
            best = max(best, (right - left) * min(height[left], height[right]))
            if height[left] < height[right]:
                left += 1
            else:
                right -= 1
        return best
""",
        examples=[
            Example(
                {"height": [1, 8, 6, 2, 5, 4, 8, 3, 7]},
                49,
                "The lines at indices 1 and 8 hold min(8, 7) * 7 = 49 units.",
            ),
            Example({"height": [1, 1]}, 1),
        ],
        hidden_inputs=[
            {"height": [4, 3, 2, 1, 4]},
            {"height": [1, 2, 1]},
            {"height": [2, 3, 4, 5, 18, 17, 6]},
            {"height": [0, 0]},
            {"height": [1, 2, 4, 3]},
        ],
    ),
    Problem(
        title="3Sum",
        difficulty=Difficulty.MEDIUM,
        prompt=(
            "Given an integer array `nums`, return every unique triplet "
            "`[nums[i], nums[j], nums[k]]` where `i`, `j` and `k` are distinct "
            "indices and the three values sum to `0`.\n\n"
            "The result must not contain duplicate triplets. You may return the "
            "triplets, and the values within each triplet, in any order."
        ),
        time_complexity="O(n^2)",
        space_complexity="O(1) extra",
        method="threeSum",
        signature="(self, nums: List[int]) -> List[List[int]]",
        params=["nums"],
        imports=LIST,
        normalize="sorted(sorted(triplet) for triplet in result)",
        reference="""
class Solution:
    def threeSum(self, nums):
        nums = sorted(nums)
        triplets = []
        for i in range(len(nums) - 2):
            if i > 0 and nums[i] == nums[i - 1]:
                continue
            left, right = i + 1, len(nums) - 1
            while left < right:
                total = nums[i] + nums[left] + nums[right]
                if total < 0:
                    left += 1
                elif total > 0:
                    right -= 1
                else:
                    triplets.append([nums[i], nums[left], nums[right]])
                    left += 1
                    while left < right and nums[left] == nums[left - 1]:
                        left += 1
                    right -= 1
        return triplets
""",
        examples=[
            Example(
                {"nums": [-1, 0, 1, 2, -1, -4]},
                [[-1, -1, 2], [-1, 0, 1]],
            ),
            Example({"nums": [0, 1, 1]}, [], "No triplet sums to 0."),
            Example({"nums": [0, 0, 0]}, [[0, 0, 0]]),
        ],
        hidden_inputs=[
            {"nums": [0, 0, 0, 0]},
            {"nums": [-2, 0, 1, 1, 2]},
            {"nums": [1, 2, -2, -1]},
            {"nums": [-4, -2, -2, -2, 0, 1, 2, 2, 2, 3, 3, 4, 4, 6, 6]},
            {"nums": [3, -2, 1, 0]},
        ],
    ),
    Problem(
        title="Coin Change",
        difficulty=Difficulty.MEDIUM,
        prompt=(
            "You are given an array `coins` of coin denominations and a target "
            "`amount`.\n\n"
            "Return the fewest coins needed to make up exactly `amount`, or `-1` "
            "if it cannot be done. You have an unlimited supply of each coin."
        ),
        time_complexity="O(amount * coins)",
        space_complexity="O(amount)",
        method="coinChange",
        signature="(self, coins: List[int], amount: int) -> int",
        params=["coins", "amount"],
        imports=LIST,
        reference="""
class Solution:
    def coinChange(self, coins, amount):
        unreachable = amount + 1
        fewest = [0] + [unreachable] * amount
        for total in range(1, amount + 1):
            for coin in coins:
                if coin <= total:
                    fewest[total] = min(fewest[total], fewest[total - coin] + 1)
        return fewest[amount] if fewest[amount] != unreachable else -1
""",
        examples=[
            Example({"coins": [1, 2, 5], "amount": 11}, 3, "11 = 5 + 5 + 1."),
            Example({"coins": [2], "amount": 3}, -1),
            Example({"coins": [1], "amount": 0}, 0),
        ],
        hidden_inputs=[
            {"coins": [1], "amount": 2},
            {"coins": [2, 5, 10, 1], "amount": 27},
            {"coins": [186, 419, 83, 408], "amount": 6249},
            {"coins": [3, 7], "amount": 5},
            {"coins": [1, 3, 4], "amount": 6},
        ],
    ),
    Problem(
        title="Number of Islands",
        difficulty=Difficulty.MEDIUM,
        prompt=(
            'Given an `m x n` grid of `"1"` (land) and `"0"` (water), return the '
            "number of islands.\n\n"
            "An island is a group of land cells connected horizontally or "
            "vertically. Everything outside the grid is water."
        ),
        time_complexity="O(m * n)",
        space_complexity="O(m * n)",
        method="numIslands",
        signature="(self, grid: List[List[str]]) -> int",
        params=["grid"],
        imports=LIST,
        reference="""
class Solution:
    def numIslands(self, grid):
        rows, cols = len(grid), len(grid[0])
        islands = 0
        for row in range(rows):
            for col in range(cols):
                if grid[row][col] != "1":
                    continue
                islands += 1
                stack = [(row, col)]
                grid[row][col] = "0"
                while stack:
                    r, c = stack.pop()
                    for nr, nc in ((r + 1, c), (r - 1, c), (r, c + 1), (r, c - 1)):
                        if 0 <= nr < rows and 0 <= nc < cols and grid[nr][nc] == "1":
                            grid[nr][nc] = "0"
                            stack.append((nr, nc))
        return islands
""",
        examples=[
            Example(
                {
                    "grid": [
                        ["1", "1", "1", "1", "0"],
                        ["1", "1", "0", "1", "0"],
                        ["1", "1", "0", "0", "0"],
                        ["0", "0", "0", "0", "0"],
                    ]
                },
                1,
            ),
            Example(
                {
                    "grid": [
                        ["1", "1", "0", "0", "0"],
                        ["1", "1", "0", "0", "0"],
                        ["0", "0", "1", "0", "0"],
                        ["0", "0", "0", "1", "1"],
                    ]
                },
                3,
            ),
        ],
        hidden_inputs=[
            {"grid": [["0"]]},
            {"grid": [["1"]]},
            {"grid": [["1", "0", "1", "0", "1"]]},
            {"grid": [["1", "0"], ["0", "1"]]},
            {
                "grid": [
                    ["1", "1", "1"],
                    ["0", "1", "0"],
                    ["1", "1", "1"],
                ]
            },
            {
                "grid": [
                    ["1", "0", "1", "1", "0"],
                    ["1", "0", "0", "1", "0"],
                    ["0", "1", "0", "0", "1"],
                    ["0", "1", "1", "0", "1"],
                ]
            },
        ],
    ),
    Problem(
        title="Longest Consecutive Sequence",
        difficulty=Difficulty.MEDIUM,
        prompt=(
            "Given an unsorted integer array `nums`, return the length of the "
            "longest run of consecutive integers that can be formed from its "
            "elements.\n\n"
            "Your solution should run in `O(n)` time."
        ),
        time_complexity="O(n)",
        space_complexity="O(n)",
        method="longestConsecutive",
        signature="(self, nums: List[int]) -> int",
        params=["nums"],
        imports=LIST,
        reference="""
class Solution:
    def longestConsecutive(self, nums):
        values = set(nums)
        best = 0
        for value in values:
            if value - 1 in values:
                continue
            length = 1
            while value + length in values:
                length += 1
            best = max(best, length)
        return best
""",
        examples=[
            Example(
                {"nums": [100, 4, 200, 1, 3, 2]},
                4,
                "The longest run is [1, 2, 3, 4].",
            ),
            Example({"nums": [0, 3, 7, 2, 5, 8, 4, 6, 0, 1]}, 9),
            Example({"nums": [1, 0, 1, 2]}, 3),
        ],
        hidden_inputs=[
            {"nums": []},
            {"nums": [5]},
            {"nums": [10, 30, 20]},
            {"nums": [-3, -2, -1, 0, 1, 5, 6]},
            {"nums": [9, 1, 4, 7, 3, -1, 0, 5, 8, -1, 6]},
        ],
    ),
    # ---------------------------------------------------------------- Hard
    Problem(
        title="Trapping Rain Water",
        difficulty=Difficulty.HARD,
        prompt=(
            "Given `n` non-negative integers describing an elevation map where "
            "each bar has width `1`, return how many units of rain water the map "
            "traps after it rains."
        ),
        time_complexity="O(n)",
        space_complexity="O(1)",
        method="trap",
        signature="(self, height: List[int]) -> int",
        params=["height"],
        imports=LIST,
        reference="""
class Solution:
    def trap(self, height):
        left, right = 0, len(height) - 1
        left_max = right_max = water = 0
        while left < right:
            if height[left] < height[right]:
                left_max = max(left_max, height[left])
                water += left_max - height[left]
                left += 1
            else:
                right_max = max(right_max, height[right])
                water += right_max - height[right]
                right -= 1
        return water
""",
        examples=[
            Example(
                {"height": [0, 1, 0, 2, 1, 0, 1, 3, 2, 1, 2, 1]},
                6,
                "The bars trap 6 units of water between them.",
            ),
            Example({"height": [4, 2, 0, 3, 2, 5]}, 9),
        ],
        hidden_inputs=[
            {"height": [1]},
            {"height": [3, 0, 3]},
            {"height": [5, 4, 3, 2, 1]},
            {"height": [2, 0, 2, 0, 2]},
            {"height": [0, 7, 1, 4, 6]},
            {"height": [5, 2, 1, 2, 1, 5]},
        ],
    ),
]


def run_driver(problem: Problem, input: dict) -> Any:
    """Executes the driver with the reference solution, as Judge0 would."""
    source = problem.driver_code.replace(CANDIDATE_CODE_STUB, problem.reference)

    with tempfile.NamedTemporaryFile("w", suffix=".py") as file:
        file.write(source)
        file.flush()
        completed = subprocess.run(
            [sys.executable, "-I", file.name],
            input=json.dumps(input),
            capture_output=True,
            text=True,
            timeout=10,
            check=True,
        )

    return json.loads(completed.stdout)


def build_test_cases(problem: Problem) -> list[ProblemTestCase]:
    test_cases = []

    for ordinal, example in enumerate(problem.examples):
        actual = run_driver(problem, example.input)
        if actual != example.expected_output:
            raise ValueError(
                f"{problem.title}: example {ordinal} expected "
                f"{example.expected_output!r}, reference returned {actual!r}"
            )
        test_cases.append(
            ProblemTestCase(
                input=example.input,
                expected_output=actual,
                ordinal=ordinal,
                hidden=False,
                explanation=example.explanation,
            )
        )

    for ordinal, input in enumerate(problem.hidden_inputs):
        test_cases.append(
            ProblemTestCase(
                input=input,
                expected_output=run_driver(problem, input),
                ordinal=ordinal,
                hidden=True,
            )
        )

    return test_cases


def seed(dry_run: bool) -> None:
    with Session(engine) as db:
        python = db.exec(
            select(ProgrammingLanguage).where(
                ProgrammingLanguage.name == PYTHON_LANGUAGE_NAME
            )
        ).one()
        existing_titles = set(db.exec(select(CodingProblem.title)).all())

        for problem in PROBLEMS:
            if problem.title in existing_titles:
                print(f"skip   {problem.title} (already exists)")
                continue

            test_cases = build_test_cases(problem)
            print(
                f"verify {problem.title} [{problem.difficulty.value}] "
                f"{len(test_cases)} test cases"
            )

            if dry_run:
                continue

            coding_problem = CodingProblem(
                title=problem.title,
                prompt=problem.prompt,
                difficulty=problem.difficulty,
                is_published=True,
                optimal_time_complexity=problem.time_complexity,
                optimal_space_complexity=problem.space_complexity,
            )

            try:
                db.add(coding_problem)
                db.flush()

                for test_case in test_cases:
                    test_case.problem_id = coding_problem.id
                db.add_all(test_cases)
                db.add(
                    ProblemLanguageTemplate(
                        problem_id=coding_problem.id,
                        language_id=python.id,
                        starter_code=problem.starter_code,
                        driver_code=problem.driver_code,
                    )
                )
                db.commit()
            except SQLAlchemyError:
                db.rollback()
                raise

            print(f"insert {problem.title} (id {coding_problem.id})")


if __name__ == "__main__":
    seed(dry_run="--dry-run" in sys.argv)
