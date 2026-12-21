import { Component } from "react";
import { FiAlertCircle, FiHome, FiRefreshCw } from "react-icons/fi";
import { Link, useLocation } from "react-router-dom";

/** @typedef {{ children: import('react').ReactNode, locationKey: string, isHome: boolean }} BoundaryProps */
/** @typedef {{ hasError: boolean }} BoundaryState */

/** @extends {Component<BoundaryProps, BoundaryState>} */
class PageBoundary extends Component {
  state = { hasError: false };

  /** @returns {BoundaryState} */
  static getDerivedStateFromError() {
    return { hasError: true };
  }

  /**
   * @param {BoundaryProps} previousProps
   * @param {BoundaryState} previousState
   * @returns {void}
   */
  componentDidUpdate(previousProps, previousState) {
    if (
      previousState.hasError &&
      previousProps.locationKey !== this.props.locationKey
    ) {
      this.setState({ hasError: false });
    }
  }

  render() {
    if (!this.state.hasError) return this.props.children;

    return (
      <div className="grid min-h-80 place-items-center px-4 py-8 sm:px-6">
        <section
          aria-labelledby="page-error-title"
          aria-describedby="page-error-description"
          tabIndex={-1}
          ref={(section) => section?.focus()}
          className="w-full max-w-lg rounded-2xl border border-gray-200 bg-white p-6 text-center shadow-sm sm:p-10"
        >
          <div className="mx-auto mb-5 grid size-12 place-items-center rounded-full bg-amber-50 text-amber-700">
            <FiAlertCircle aria-hidden="true" className="size-6" />
          </div>
          <h2
            id="page-error-title"
            className="text-xl font-semibold text-gray-900 sm:text-2xl"
          >
            We couldn’t display this page
          </h2>
          <p
            id="page-error-description"
            className="mt-2 text-sm leading-6 text-gray-600 sm:text-base"
          >
            Something went wrong while opening this page. Try again in a moment.
          </p>
          <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
            <button
              type="button"
              onClick={() => this.setState({ hasError: false })}
              className="inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-lg bg-blue-700 px-4 py-2 text-sm font-medium text-white hover:bg-blue-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
            >
              <FiRefreshCw aria-hidden="true" className="size-4" />
              Try again
            </button>
            {!this.props.isHome && (
              <Link
                to="/"
                replace
                className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
              >
                <FiHome aria-hidden="true" className="size-4" />
                Go to home
              </Link>
            )}
          </div>
        </section>
      </div>
    );
  }
}

/**
 * @param {{ children: import('react').ReactNode }} props
 * @returns {import('react').ReactElement}
 */
export default function PageErrorBoundary({ children }) {
  const { key, pathname } = useLocation();

  return (
    <PageBoundary locationKey={key} isHome={pathname === "/"}>
      {children}
    </PageBoundary>
  );
}
