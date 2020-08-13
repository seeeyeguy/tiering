# from dateutil.parser import parse

# from django.test import TestCase

# from score_calculator.utils.revisions import query_changes_in_daterange


# class TestRevisionsUtils(TestCase):
#     """ Test functions in score_calculator.utils.revisions """

#     fixtures = ["score_calculator/views/tests/fixtures/new_revisions.json"]

#     def test_change_query_limit_results(self):
#         """ Test the datebound change query using the option to limit
#             the number of returned results.

#             This does not verify content of the results, only that
#             results are appropriately limited when the limit parameter
#             is used. """

#         results = query_changes_in_daterange(
#             parse("2020-06-13 16:50:14.557393+00:00"),
#             parse("2021-01-01T16:31:44.939Z"),
#             MAX_N_RESULTS=1,
#         )

#         self.assertLessEqual(len(results), 1)

#     def test_change_query_new_only_limit_results(self):
#         """ Test the datebound new projects query using the option to limit
#             the number of returned results.

#             This does not verify content of the results, only that
#             results are appropriately limited when the limit parameter
#             is used. """

#         results = query_changes_in_daterange(
#             parse("2020-06-13 16:50:14.557393+00:00"),
#             parse("2021-01-01T16:31:44.939Z"),
#             new_only=True,
#             MAX_N_RESULTS=1,
#         )

#         self.assertLessEqual(len(results), 1)

#     def test_change_query_all_changes_users_limit_results(self):
#         """ Test the datebound all projects changes from users query using
#             the option to limit the number of returned results.

#             This does not verify content of the results, only that
#             results are appropriately limited when the limit parameter
#             is used. """

#         results = query_changes_in_daterange(
#             parse("2019-01-01T16:31:44.939Z"),
#             parse("2021-01-01T16:31:44.939Z"),
#             new_only=True,
#             source="USER",
#             MAX_N_RESULTS=10,
#         )

#         self.assertLessEqual(len(results), 10)

#     def test_change_query_only_new_changes_users_limit_results(self):
#         """ Test the datebound new projects changes from users query using
#             the option to limit the number of returned results.

#             This does not verify content of the results, only that
#             results are appropriately limited when the limit parameter
#             is used. """

#         results = query_changes_in_daterange(
#             parse("2019-01-01T16:31:44.939Z"),
#             parse("2021-01-01T16:31:44.939Z"),
#             new_only=True,
#             source="USER",
#             MAX_N_RESULTS=1,
#         )

#         self.assertLessEqual(len(results), 1)
